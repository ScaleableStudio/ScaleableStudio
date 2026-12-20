# Brand AI Audit intake form

Step 1 for clients **after they buy the Brand AI Audit**. Not a public page: `noindex`, kept out of `robots.txt`
crawling, the sitemap and the site menu. Clients get the link with their purchase.

- Published page: `home/intake/index.html` → https://scalablestudio.online/intake/
- Source: `source/netlify-2026-12-20.html`, Ann's form exactly as it was served at intake.scalablestudio.online
  (Netlify + Formspree) on 2026-12-20, sha256 in `config.json`.
- Build: `node tools/intake/build-intake.js` (settings and draft consent wording in `config.json`);
  `--check` fails if the page is out of date. If Ann sends a new version, replace the source and rebuild: every
  change must match exactly once, so the build stops rather than guess.

What the build changes: Brand Standards V4.4 colour tokens, Georgia + Carlito, supplied logo (NAME_DARK on navy),
"Scalable Studio System" (the retired "Systems" is gone), two required consent boxes (AI use; kept no longer than
24 months), legal line, Formspree → `forms.scalablestudio.ai/api/intake` (ss-forms on Liberty → ops@), the
Netlify script removed. The questions themselves are Ann's and are unchanged.

## The endpoint (Liberty)

`ss-forms/serve.diff` and `ss-forms/contact.diff` add `POST /api/intake` to
`Scriptorium/Projects/ScalableStudio/revamp-online/deploy/`. It requires both consents, logs each intake first to
`~/peter/services/ss-revamp/leads/intake.jsonl` (chmod 600) and mails it to ops@ through the ops@ mailbox (same
`SMTP_PASSWORD`). Tested locally with no password: 503 with the intake kept in the log, 400 without consent,
403 from other sites, 204 preflight. The log needs a 24-month rule in Liberty `tools/retention`.

## Order to go live (each step needs Ken's word)
1. Apply the ss-forms patch on Liberty, `systemctl --user restart ss-forms`, send one test intake.
2. Merge this PR (publishes /intake/).
3. intake.scalablestudio.online: Hostinger DNS snapshot + gateway dry run (`-Account ann`), then either point the
   CNAME at a redirect to /intake/ or retire it. Turn off the Netlify site and the Formspree form after that.
