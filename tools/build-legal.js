// Builds the legal pages of scalablestudio.online (Ken 2026-12-08) from the approved masters copy.
// For each page in tools/legal.json: take its <main> content, set "Last updated" to the publication date, point the
// cross-links at /legal/domain-store/<slug>/, and wrap it in the site template (header, footer, styles of the Contact
// page). Also writes the /legal/ hub, adds a "Legal" footer link to every page and the URLs to the sitemap.
// The wording comes from the masters, plus the approved corrections listed in tools/legal.json (updates, hub_note).
// The visitor counter at the end of the template page is kept. Usage (from the repository root): node tools/build-legal.js [--check]
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'legal.json'), 'utf8'));
const checkOnly = process.argv.includes('--check');
const lf = s => s.replace(/\r\n/g, '\n');
const read = p => lf(fs.readFileSync(path.resolve(root, p), 'utf8'));
const between = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`missing ${a} … ${b}`); return [i, j + b.length]; };
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const written = [];
function write(rel, text) {
  const file = path.join(root, 'home', rel);
  const old = fs.existsSync(file) ? lf(fs.readFileSync(file, 'utf8')) : null;
  if (old === text) return;
  written.push(rel);
  if (!checkOnly) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); }
}

// Template: the Contact page minus its own JSON-LD, main content and page script.
let tpl = read(cfg.template);
tpl = tpl.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '');
const [ms, me] = between(tpl, '<main id="main">', '</main>');
tpl = tpl.slice(0, ms) + '%%MAIN%%' + tpl.slice(me);
const siteJs = '<script src="/assets/site.js" defer></script>';
const counter = (tpl.match(/<!-- Cloudflare Web Analytics -->.*<!-- End Cloudflare Web Analytics -->/) || [])[0];
if (!counter) throw new Error(`${cfg.template}: the visitor counter is missing`);
tpl = tpl.slice(0, tpl.indexOf(siteJs) + siteJs.length) + `\n${counter}\n</body>\n</html>\n`;
tpl = tpl.replace(' aria-current="page"', '');

function page(urlPath, title, description, eyebrow, h1, body) {
  const url = `${cfg.site}/${urlPath}/`;
  let h = tpl;
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} — Scalable Studio System</title>`);
  h = h.replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`);
  h = h.replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)} — Scalable Studio System`);
  h = h.replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`);
  h = h.replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);
  h = h.replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`);
  const main = `<main id="main">
    <section class="page-hero" aria-labelledby="legal-title">
      <canvas data-grid="page" aria-hidden="true"></canvas>
      <div class="shell">
        <p class="eyebrow">${eyebrow}</p>
        <h1 id="legal-title">${h1}</h1>
        <hr class="rule short">
      </div>
    </section>
    <section class="section legal-section">
      <div class="shell legal-body">
${body}
      </div>
    </section>
  </main>`;
  return h.replace('%%MAIN%%', main);
}

// The six Domain Store pages.
const links = [];
for (const p of cfg.pages) {
  const src = read(path.join(cfg.source_dir, p.file));
  let inner = src.slice(src.indexOf('<main>') + 6, src.indexOf('</main>'));
  inner = inner.replace(/<!--[\s\S]*?-->\s*/g, '');
  const title = (inner.match(/<h1>([^<]+)<\/h1>/) || [])[1];
  if (!title) throw new Error(`${p.file}: no <h1>`);
  inner = inner.replace(/<h1>[^<]+<\/h1>\s*/, '');
  if (!/Last updated: [A-Za-z]+ \d+, \d{4}/.test(inner)) throw new Error(`${p.file}: no Last updated line`);
  inner = inner.replace(/Last updated: [A-Za-z]+ \d+, \d{4}/, `Last updated: ${(p.updates || {}).date || cfg.published}`);
  for (const [from, to] of (p.updates || {}).replace || []) {
    if (inner.split(from).length !== 2) throw new Error(`${p.file}: a correction does not match once: ${from}`);
    inner = inner.replace(from, () => to);
  }
  for (const q of cfg.pages) inner = inner.split(`href="${q.old_url}"`).join(`href="/${cfg.store_path}/${q.slug}/"`);
  if (/href="\/legal\/(?!domain-store\/)/.test(inner)) throw new Error(`${p.file}: a cross-link was not remapped`);
  if (inner.includes('<mark')) throw new Error(`${p.file}: an open fill-in is left`);
  write(`${cfg.store_path}/${p.slug}/index.html`, page(`${cfg.store_path}/${p.slug}`, title, `${title} of the Scalable Studio System domain store.`, 'Legal · Domain Store', title, inner.trim()));
  links.push({ title, href: `/${cfg.store_path}/${p.slug}/` });
}

// The /legal/ hub.
const hub = `<p class="meta">Last updated: ${cfg.published}</p>
<p>SCALABLE STUDIO SYSTEM LLC is a Florida limited liability company operating from North Carolina as Scalable Studio System.</p>
<h2>Domain Store</h2>
<ul>
${links.map(l => `<li><a href="${l.href}">${l.title}</a></li>`).join('\n')}
</ul>
<h2>Contact</h2>
<p>${cfg.hub_note}</p>
<p>Questions about these pages: <a href="mailto:${cfg.contact}">${cfg.contact}</a>.</p>`;
write(`${cfg.hub_path}/index.html`, page(cfg.hub_path, 'Legal', 'Legal information and the domain store terms and policies of Scalable Studio System.', 'Legal', 'Legal information', hub));

// Footer link on every page (after Contact), and the sitemap.
const legalLink = `<a href="/${cfg.hub_path}/">Legal</a>`;
for (const f of [...cfg.footer_pages, ...links.map(l => `home${l.href}index.html`), `home/${cfg.hub_path}/index.html`]) {
  const file = path.resolve(root, f);
  if (!fs.existsSync(file)) continue;
  let h = lf(fs.readFileSync(file, 'utf8'));
  if (h.includes(legalLink) || !h.includes('class="footer-links"')) continue;
  const [fs0, fe] = between(h, '<nav class="footer-links"', '</nav>');
  const nav = h.slice(fs0, fe).replace(/(\s*)(<a href="https:\/\/sidebox[^"]*">SideBOX<\/a>)/, `$1$2$1${legalLink}`);
  if (!nav.includes(legalLink)) throw new Error(`${f}: footer has no SideBOX link to place Legal after`);
  h = h.slice(0, fs0) + nav + h.slice(fe);
  write(path.relative(path.join(root, 'home'), file).replace(/\\/g, '/'), h);
}
let sm = read('home/sitemap.xml');
for (const u of [`/${cfg.hub_path}/`, ...links.map(l => l.href)]) {
  const loc = `${cfg.site}${u}`;
  if (!sm.includes(`<loc>${loc}</loc>`)) sm = sm.replace('</urlset>', `  <url><loc>${loc}</loc><lastmod>${cfg.published_iso}</lastmod><changefreq>yearly</changefreq><priority>0.3</priority></url>\n</urlset>`);
}
write('sitemap.xml', sm);

console.log(`${checkOnly ? 'would change' : 'wrote'} ${written.length} file(s)${written.length ? ':\n  ' + written.join('\n  ') : ''}`);
