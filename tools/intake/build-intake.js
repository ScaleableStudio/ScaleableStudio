#!/usr/bin/env node
// build-intake.js - turns the captured Brand AI Audit intake form (Ann's Netlify build) into the SSS-hosted page.
//   node tools/intake/build-intake.js          writes home/intake/index.html (settings: tools/intake/config.json)
//   node tools/intake/build-intake.js --check  exits 1 if home/intake/index.html is out of date
// What it changes: V4.4 colour tokens and fonts, the retired "Systems" name, Formspree -> the SSS form endpoint
// (forms.scalablestudio.ai/api/intake -> ops@), written consent for AI use and the 24-month retention line,
// noindex (the form is only for clients who bought the audit), and the Netlify script is dropped.
// Every replacement must match exactly once; if Ann sends a new version and a match fails, the build stops.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..', '..');
const C = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const js = s => JSON.stringify(String(s));

let html = fs.readFileSync(path.join(ROOT, C.source), 'utf8');
const sha = crypto.createHash('sha256').update(html).digest('hex');
if (C.sourceSha256 && sha !== C.sourceSha256) console.warn(`note: source changed (sha256 ${sha.slice(0, 12)}), check the result by eye`);

function swap(from, to) {
  const n = html.split(from).length - 1;
  if (n !== 1) { console.error(`build stopped: expected 1 match, found ${n}:\n  ${String(from).slice(0, 90)}`); process.exit(2); }
  html = html.replace(from, () => to);
}

// ---- head: title, noindex, icons, Carlito + Gelasio ----
swap('<title>Brand Intake — AI Brand Audit</title>', [
  `<title>${esc(C.title)}</title>`,
  '<meta name="robots" content="noindex, nofollow">',
  '<meta name="referrer" content="strict-origin-when-cross-origin">',
  '<meta name="theme-color" content="#314252">',
  '<link rel="icon" href="/favicon.ico" sizes="48x48">',
  '<link rel="icon" href="/assets/favicon-32.png" type="image/png" sizes="32x32">',
  '<link rel="preconnect" href="https://fonts.googleapis.com">',
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
  '<link href="https://fonts.googleapis.com/css2?family=Carlito:ital,wght@0,400;0,700;1,400&family=Gelasio:wght@400&display=swap" rel="stylesheet">'
].join('\n'));

// ---- colour tokens and fonts (V4.4: seven tokens, Georgia + Carlito) ----
html = html.replace(/:root \{[\s\S]*?\n  \}/, () => ':root {\n' + Object.entries(C.tokens).map(([k, v]) => `    ${k}: ${v};`).join('\n') + '\n  }');
for (const [from, to] of Object.entries(C.rgba)) html = html.split(`rgba(${from},`).join(`rgba(${to},`);
// places where the token swap would put navy on navy or brass text on cream
swap('</style>', `
  /* ── SSS V4.4 fixes ── */
  .rail-label, .rail-item .num { color: rgba(255,255,255,0.55); }
  .rail-item.done .num, .rail-item.current .num { color: var(--gold); }
  .rail-logo { display: block; width: 190px; max-width: 100%; height: auto; margin-bottom: 14px; }
  .btn-primary:hover { background: var(--ink); opacity: 0.88; }
  #done .next-list li::before { color: var(--ink); }
  .errbox { border-left-color: var(--gold); }
  .consent { margin: 0 0 26px; }
  .consent .choice { font-size: 14px; }
  .legal-foot { margin-top: 48px; padding-top: 18px; border-top: 1px solid var(--rule); font-size: 12.5px; color: var(--ink); line-height: 1.6; }
  .legal-foot a { color: var(--ink); }
</style>`);

// ---- name: the retired "Scalable Studio Systems" ----
swap('<p class="byline">a service of Scalable Studio Systems</p>',
  `<img class="rail-logo" src="${esc(C.logo)}" alt="Scalable Studio System" width="190" height="32">\n      <p class="byline">${esc(C.byline)}</p>`);
swap("b.push('SCALABLE STUDIO SYSTEMS — BRAND INTAKE');", "b.push('SCALABLE STUDIO SYSTEM — BRAND INTAKE');");

// ---- form target: Formspree -> SSS endpoint; the trap field is the one ss-forms checks ----
swap('<form id="intake" action="https://formspree.io/f/xaqgebpl" method="POST" novalidate>', `<form id="intake" action="${esc(C.endpoint)}" method="POST" novalidate>`);
swap('<input type="hidden" name="_subject" id="email-subject" value="Brand Intake">\n', '');
swap('<input type="hidden" name="_replyto" id="reply-to" value="">\n', '');
swap('<input type="text" name="_gotcha" class="hidden-field" tabindex="-1" autocomplete="off">',
  `<input type="text" name="${esc(C.trapField)}" class="hidden-field" tabindex="-1" autocomplete="off" aria-hidden="true">`);

// ---- written consent on the review step ----
const K = C.consent;
swap('<div class="review-list" id="review-list"></div>', `<div class="review-list" id="review-list"></div>

          <div class="q consent" id="consent">
            <span class="q-label">${esc(K.heading)}</span>
            <div class="choices">
              <label class="choice"><input type="checkbox" name="consent_ai" value="yes" required> <span>${esc(K.ai)}</span></label>
              <label class="choice"><input type="checkbox" name="consent_retention" value="yes" required> <span>${esc(K.retention)}</span></label>
            </div>
          </div>`);
swap('      </form>\n', `      </form>

      <p class="legal-foot">${esc(C.legalName)} · Questions about your data: <a href="mailto:${esc(C.legalContact)}">${esc(C.legalContact)}</a></p>
`);

// ---- submit: JSON to ss-forms, both consents required, no Formspree fields ----
swap(`    var brand = v('brand_name');
    document.getElementById('email-subject').value = 'Brand Intake — ' + (brand !== '—' ? brand : 'New submission');
    var re_ = document.getElementById('reply-to');
    if (re_) re_.value = v('client_email') !== '—' ? v('client_email') : '';
    document.getElementById('claude-block').value = buildBlock();
`, `    var cAi = form.querySelector('[name="consent_ai"]'), cRet = form.querySelector('[name="consent_retention"]');
    if (!cAi.checked || !cRet.checked) {
      var miss = [];
      if (!cAi.checked) miss.push(${js(K.missingAi)});
      if (!cRet.checked) miss.push(${js(K.missingRetention)});
      elErrL.innerHTML = miss.map(function (m) { return '<li>' + m + '</li>'; }).join('');
      elErr.classList.add('show');
      document.getElementById('consent').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    document.getElementById('claude-block').value = buildBlock();
    var payload = {
      brand_name: v('brand_name') !== '—' ? v('brand_name') : '',
      email: v('client_email') !== '—' ? v('client_email') : '',
      consent_ai: 'yes', consent_retention: 'yes',
      intake: document.getElementById('claude-block').value
    };
    payload[${js(C.trapField)}] = form.querySelector('[name=' + ${js(JSON.stringify(C.trapField))} + ']').value;
`);
swap(`    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    })`, `    fetch(form.action, {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'content-type': 'application/json', 'accept': 'application/json' },
      mode: 'cors', credentials: 'omit'
    })`);

// ---- drop the Netlify script ----
html = html.replace(/\n?<script async src="\/\.netlify\/[^>]*><\/script>\s*$/, '\n');
if (/netlify|formspree/i.test(html)) { console.error('build stopped: a Netlify or Formspree reference is left'); process.exit(2); }

const out = path.join(ROOT, C.output);
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  if (cur !== html) { console.error(C.output + ' is out of date: run node tools/intake/build-intake.js'); process.exit(1); }
  console.log(C.output + ' is up to date');
} else {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('wrote ' + C.output + ' (' + html.length + ' bytes)');
}
