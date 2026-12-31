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

## Short links (2026-12-22)

`grateful.gg/b/<code>` sends people to the Bubbles room in a calendar invite. Gigi writes `b:<code>` -> the long
`https://app.grateful.gg/...` link into the KV namespace `short-links` (binding `LINKS`), which runs out a day after the call. A code that
is unknown or has run out goes to the Bubbles page. The `/b/` folder name is taken: never make a share page called `b`.
Uploaded through the Cloudflare API with the binding, compatibility date 2026-12-02 and logs on; the route is unchanged.

## Vision boards and the Welcome card (2026-12-28)

`grateful.gg/ai/vision/<token>/` is answered by the Worker (no folder in this repo): the board's own card, "Max's 2027
Vision Board", its word for the year, and a picture of the board drawn by the card service
(`grateful-edge.gigi-grateful.workers.dev/vision/<token>/og.jpg?v=<version>`). The app's edge finds it for
app.grateful.gg/ai/vision/<token>, so every board link Gigi texts shows that person's board.
`og-default.jpg` (every app page without a card of its own) is the square Welcome to the Oasis picture (the iPhone app's
icon); WhatsApp's fetcher gets `og-default-wide.jpg`.

## Personal page links (2026-12-30)

`grateful.gg/p/<code>` is a Giraffe's own link to their page: their card (their photo, their name, drawn on this Mac and
kept in Oasis storage under an unguessable name) and a redirect to their claim link. The script that mints them writes
`p:<code>` -> `{ to, img, wide, title, desc }` into `short-links` (LINKS). Nothing about them is in this repo (it is public).
Only `https://app.grateful.gg/claim/` is followed and only Oasis storage pictures are shown; an unknown code gets the plain
Oasis card and goes to the Oasis. Never make a share page called `p`.
