# grateful.gg edge (Cloudflare)

Since 2026-12-01 grateful.gg's DNS is on Cloudflare (hazel/louis.ns.cloudflare.com; registrar still GoDaddy).
Only the four apex A records (GitHub Pages) are proxied; every other record (app, www, auth, health, staging,
mail, send, DKIM, DMARC, verifications) is DNS only, exactly as it was at GoDaddy.

`grateful-share-cards.js` is the Worker on route `grateful.gg/*` (Cloudflare account "Default account",
Worker `grateful-share-cards`). WhatsApp's link-preview fetcher gets a page's WIDE card, everyone else (iMessage,
Slack, X...) the SQUARE one:

- `og:image` = the square 1080x1080 card (also what GitHub serves if the Worker is off).
- `<meta name="gg:image:wide" content="https://grateful.gg/<slug>/cover-<hash>.jpg">` = the 1200x630 card.

Pages without `gg:image:wide` pass through untouched. Zone settings kept so pages are byte-identical to GitHub:
email obfuscation off, automatic HTTPS rewrites off, browser cache TTL = respect existing headers, browser
integrity check off, SSL Full, Always Use HTTPS on. Edit the Worker in the dashboard, then copy it here.
