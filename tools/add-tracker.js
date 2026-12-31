// Puts the Metricool tag (tools/tracker.json) on every page that carries the Cloudflare counter, right after it.
// Domain Store pages allow no inline script (their Content-Security-Policy), so they load the same code from
// domain-store/assets/metricool.js, and their policy allows Metricool's host for the script and its counting picture.
// The store builder (vsWEBSITES websites/domain-store/store) makes the same lines itself.
// Safe to run again. Usage (from the repository root): node tools/add-tracker.js [--check]
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', 'home');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'tracker.json'), 'utf8'));
const check = process.argv.includes('--check');
const inline = `${cfg.open}<script>${cfg.script}</script>${cfg.close}`;
const storeFile = path.join(root, 'domain-store', 'assets', 'metricool.js');
const CSP = /(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(">)/;

function allow(csp, directive, sources) {
  return csp.split(';').map((part) => {
    const words = part.trim().split(/\s+/);
    if (words[0] !== directive) return part;
    const add = sources.filter((s) => !words.includes(s));
    return add.length ? `${part} ${add.join(' ')}` : part;
  }).join(';');
}

function update(html, file) {
  let h = html;
  const src = path.relative(path.dirname(file), storeFile).replace(/\\/g, '/');
  const tag = CSP.test(html) ? `${cfg.open}<script src="${src}" defer></script>${cfg.close}` : inline;
  const old = h.indexOf(cfg.open);
  if (old >= 0) {
    h = h.slice(0, old) + tag + h.slice(h.indexOf(cfg.close, old) + cfg.close.length);
  } else {
    const eol = h.includes('\r\n') ? '\r\n' : '\n';
    h = h.replace(cfg.after, () => `${cfg.after}${eol}${tag}`);
  }
  return h.replace(CSP, (m, a, csp, z) =>
    a + allow(allow(csp, 'script-src', [cfg.host]), 'img-src', [cfg.host]) + z);
}

let changed = 0, same = 0;
const skipped = [];
const js = `${cfg.script}\n`;
if (!fs.existsSync(storeFile) || fs.readFileSync(storeFile, 'utf8').replace(/\r\n/g, '\n') !== js) {
  changed++;
  if (!check) fs.writeFileSync(storeFile, js);
}
for (const f of fs.readdirSync(root, { recursive: true }).filter((n) => n.endsWith('.html'))) {
  const file = path.join(root, f);
  const html = fs.readFileSync(file, 'utf8');
  if (!html.includes(cfg.after)) { skipped.push(f); continue; }
  const next = update(html, file);
  if (next === html) { same++; continue; }
  changed++;
  if (!check) fs.writeFileSync(file, next);
}
console.log(`${check ? 'would change' : 'changed'} ${changed}, already right ${same}, no counter (left alone): ${skipped.join(', ') || 'none'}`);
if (check && changed) process.exit(1);
