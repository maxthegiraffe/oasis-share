// grateful.gg share links: WhatsApp gets the wide card, everyone else (iMessage, Slack, X...) the square one.
//
// Pages stay plain GitHub Pages. A share page keeps its SQUARE card in og:image (what every app sees by default,
// and what GitHub serves if this Worker is ever off) and may add its WIDE card in
//   <meta name="gg:image:wide" content="https://grateful.gg/<slug>/cover-wide-<hash>.jpg">
// When WhatsApp's link-preview fetcher asks for such a page, this Worker swaps the og/twitter image tags to the wide
// card. Anything else passes through untouched. On any error the request goes straight to GitHub Pages.
//
// Route: grateful.gg/*  (request limit failure mode: fail open)

const WIDE_W = "1200";
const WIDE_H = "630";

export default {
  async fetch(request, env, ctx) {
    ctx.passThroughOnException();
    const res = await fetch(request);
    const ua = request.headers.get("user-agent") || "";
    if (!/whatsapp/i.test(ua) || request.method !== "GET") return res;
    if (!(res.headers.get("content-type") || "").includes("text/html")) return res;

    const html = await res.text();
    const m = html.match(/<meta\s+name="gg:image:wide"\s+content="([^"]+)"/i);
    if (!m) return new Response(html, res);
    const wide = m[1];

    const set = (src, attr, key, value) =>
      src.replace(new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`, "gi"), (_, a, b) => a + value + b);
    let out = html;
    out = set(out, "property", "og:image", wide);
    out = set(out, "property", "og:image:secure_url", wide);
    out = set(out, "property", "og:image:width", WIDE_W);
    out = set(out, "property", "og:image:height", WIDE_H);
    out = set(out, "name", "twitter:image", wide);

    const headers = new Headers(res.headers);
    headers.delete("content-length");
    headers.set("x-gg-card", "wide");
    return new Response(out, { status: res.status, statusText: res.statusText, headers });
  },
};
