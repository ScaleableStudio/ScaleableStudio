# Scalable Studio System home site (V4.4 revamp)

Live at `https://scalablestudio.online` (GitHub Pages from this repository's `home/` folder).

## Design source

The revamp of 2026-12-03 (Ken's request for Ann): every word and fact of the V2 site kept, restyled to **Brand Standards
V4.4** (seven colour tokens, Georgia + Carlito, supplied logo files) and made interactive inside the palette. Worked out
in Scriptorium at `Projects/ScalableStudio/revamp-online/` (audit.md lists the possibilities and Ann's decisions) and
copied here by its `tools/to-home.js`. Structure ideas from HTML5 UP (credited in the footer).

## Pages

- `index.html`: Home (studio, Recover / Frame / Grow, What we build explorer, about, contact call to action); living
  brass dot grid in the hero (`assets/site.js`).
- `contact/index.html`: the contact letter (Ken 2026-12-03). Visitors fill in a short letter (name, email, what they hope
  to create, optional P.S. questions); **Send** posts it to `https://forms.scalablestudio.ai/api/contact`, a small
  endpoint on the studio's own server that emails **ops@scalablestudio.online** (Reply-To = the visitor). It accepts notes
  only from this site, has a hidden spam trap and a limit of 5 notes per visitor per hour. If it is down, the page asks
  visitors to email ops@ directly.
- `about/index.html`: redirects to `/#about`; keeps old links working.
- `404.html`, `robots.txt`, `sitemap.xml`; structured data and a share card (`assets/og-image.jpg`) on each page.
- `assets/style.css` (V4.4 tokens), `assets/site.js`, `assets/logo/` (web copies of Ann's supplied logo files).
- Kept for links from other places (email signatures, sister sites): `assets/ss-logo.png`, `assets/ss-logo-lockup.png`.
- Favicons: `/favicon.ico`, `assets/favicon-32.png`, `assets/favicon-192.png`, `assets/apple-touch-icon.png`.

## Legal page (prepared, not published)

`../drafts/legal/index.html` holds the finished layout with sections for privacy, terms, refunds, disclaimer,
accessibility, data removal requests and contact. Each section is marked "Being prepared" and lists what it must
cover; the HTML comments hold facts about how the site works today. To publish: add approved wording, move it to
`home/legal/index.html`, remove its `noindex`, and add a `Legal` link to every page's footer. The contact letter now
collects a name and email address, so the privacy section should say how those notes are handled.

## Open items

- Ebook kits: the page is prepared in `../drafts/ebook-kits/` (Ken, MAC order 2026-11-07). Ann adds kit folders; setting
  `visible` to true in its `kits.json` publishes /ebook-kits/. The revamp's Ebook kits links go to the Payhip store.
- Legal wording (see above).
