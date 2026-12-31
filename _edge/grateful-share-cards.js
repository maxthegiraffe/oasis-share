// grateful.gg share links: WhatsApp gets the wide card, everyone else (iMessage, Slack, X...) the square one.
//
// Pages stay plain GitHub Pages. A share page keeps its SQUARE card in og:image (what every app sees by default,
// and what GitHub serves if this Worker is ever off) and may add its WIDE card in
//   <meta name="gg:image:wide" content="https://grateful.gg/<slug>/cover-wide-<hash>.jpg">
// When WhatsApp's link-preview fetcher asks for such a page, this Worker swaps the og/twitter image tags to the wide
// card. Anything else passes through untouched. On any error the request goes straight to GitHub Pages.
//
// Short links (Max, 2026-12-22: "can we have a link shortener so it looks less messy in the invite?"): grateful.gg/b/<code> goes to
// the Bubbles room Gigi put in a calendar invite. She writes `b:<code>` -> the long link into the KV namespace "short-links"
// (binding LINKS) with the day it runs out; this Worker only reads. A code that is unknown or has run out goes to the Bubbles page.
// Only addresses on app.grateful.gg are ever followed, so a bad value can never send someone to another site.
//
// Route: grateful.gg/*  (request limit failure mode: fail open)

// A 2027 vision board's link preview (Max, 2026-12-28: "lets make sure each person gets a personalized thumbnail"). The
// board lives at app.grateful.gg/ai/vision/<token>; the app's edge looks for its card at grateful.gg/ai/vision/<token>/
// (oasis-stack apps/staging-edge/lib/link-preview.ts), and this answers it: "Max's 2027 Vision Board", their word for the
// year, and a picture of their board drawn by the card service (grateful-edge, /vision/<token>/og.jpg; the address carries
// the board's version, so a changed board is drawn again). A slow or failed lookup still answers, without the name.
//
// The basic Oasis picture (Max, 2026-12-28: "update that basic image for the oasis to the new one that says welcome to the
// oasis"): /og-default.jpg is the square Welcome to the Oasis card; WhatsApp's fetcher gets its wide copy.
const VISION = /^\/ai\/vision\/([a-f0-9]{24})\/?$/;
const CARDS = "https://grateful-edge.gigi-grateful.workers.dev";
const APP = "https://app.grateful.gg";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const firstName = (s) => String(s || "").trim().split(/\s+/)[0].slice(0, 16);
const owns = (n) => (/s$/i.test(n) ? `${n}'` : `${n}'s`);
// the same version the card service checks (grateful-edge src/vision-card.mjs boardVersion): keep the two in step
function boardVersion(b) {
  const goals = (Array.isArray(b && b.goals) ? b.goals : []).slice(0, 12);
  const s = [b.name, b.partner, b.word, b.palette, b.couple ? 1 : 0, ...goals.map((g) => `${(g && g.part) || ""}:${(g && g.image_url) || ""}`)].join("|");
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
async function visionBoard(token, ctx) {
  const key = new Request(`https://edge.internal/vision/${token}`);
  const hit = await caches.default.match(key);
  if (hit) return hit.json();
  const b = await fetch(`${APP}/functions/visionBoard`, {
    method: "POST", headers: { "content-type": "application/json", "user-agent": "Mozilla/5.0 (Macintosh) GratefulGG/1.0" },
    body: JSON.stringify({ action: "get", token }), signal: AbortSignal.timeout(650),
  }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!b || !b.ok || !Array.isArray(b.goals)) return null;
  ctx.waitUntil(caches.default.put(key, new Response(JSON.stringify(b), { headers: { "cache-control": "max-age=60" } })));
  return b;
}
async function visionCard(token, ctx) {
  const b = await visionBoard(token, ctx);
  const n = b ? firstName(b.name) : "", p = b ? firstName(b.partner) : "";
  const title = b && b.couple && n && p ? `${n} & ${owns(p)} 2027 Vision Board` : n && n !== "Your" && n !== "My" ? `${owns(n)} 2027 Vision Board` : "A 2027 Vision Board";
  const word = b && b.word ? String(b.word).slice(0, 40) : "";
  const desc = word ? `Word for the year: ${word} · Made with Gigi on the Oasis` : "Made with Gigi on the Oasis";
  const img = `${CARDS}/vision/${token}/og.jpg${b ? `?v=${boardVersion(b)}` : ""}`;
  const app = `${APP}/ai/vision/${token}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="robots" content="noindex">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:secure_url" content="${esc(img)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1080">
<meta property="og:image:height" content="1080">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
<link rel="canonical" href="${esc(app)}">
<meta http-equiv="refresh" content="0;url=${esc(app)}">
</head><body><a href="${esc(app)}">${esc(title)}</a></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": b ? "public, max-age=60" : "no-store", "x-robots-tag": "noindex" } });
}

// A Giraffe's own page link (Max, 2026-12-18: "we always want to send their personal link & sharing thumbnail"; 2026-12-30
// launch plan). grateful.gg/p/<code> shows their own card (their photo, their name) and goes on to their claim link. The
// card and the claim link never live in this public repo: a script writes `p:<code>` -> { to, img, wide, title, desc } into
// the same "short-links" KV (LINKS). Only an app.grateful.gg/claim/ link is followed and only our own storage pictures are
// shown; anything else (an unknown code included) gets the plain Oasis card and goes to the Oasis.
const PAGE_LINK = /^\/p\/([a-z0-9]{8,16})\/?$/i;
const OUR_PICS = "https://axysrawypndwfzruqkdh.supabase.co/storage/v1/object/public/";
async function pageLink(code, env, ua) {
  let v = null;
  try { v = JSON.parse((await env.LINKS.get(`p:${code.toLowerCase()}`)) || "null"); } catch (e) { console.error("page link", e && e.message); }
  const to = v && typeof v.to === "string" && v.to.startsWith(`${APP}/claim/`) ? v.to : APP;
  const pic = (u) => (typeof u === "string" && u.startsWith(OUR_PICS) ? u : "");
  const wa = /whatsapp/i.test(ua);
  const own = (wa && pic(v && v.wide)) || pic(v && v.img);
  const img = own || `https://grateful.gg/og-default${wa ? "-wide" : ""}.jpg`;
  const [w, h] = wa && (!own || own === pic(v && v.wide)) ? [WIDE_W, WIDE_H] : ["1080", "1080"];
  const title = (v && v.title ? String(v.title) : "The Oasis").slice(0, 90), desc = (v && v.desc ? String(v.desc) : "").slice(0, 200);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
${desc ? `<meta name="description" content="${esc(desc)}">\n<meta property="og:description" content="${esc(desc)}">\n<meta name="twitter:description" content="${esc(desc)}">` : ""}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:secure_url" content="${esc(img)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="${w}">
<meta property="og:image:height" content="${h}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:image" content="${esc(img)}">
<meta http-equiv="refresh" content="0;url=${esc(to)}">
</head><body><a href="${esc(to)}">${esc(title)}</a></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex" } });
}

const WIDE_W = "1200";
const WIDE_H = "630";
const SHORT = /^\/b\/([a-z0-9]{6,12})\/?$/i;
const BUBBLES = "https://app.grateful.gg/bubble";

async function shortLink(code, env) {
  let to = null;
  try { to = await env.LINKS.get(`b:${code.toLowerCase()}`); } catch (e) { console.error("short link", e && e.message); }
  const ok = typeof to === "string" && to.startsWith("https://app.grateful.gg/");
  return new Response(null, { status: 302, headers: { location: ok ? to : BUBBLES, "cache-control": "no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex" } });
}

export default {
  async fetch(request, env, ctx) {
    ctx.passThroughOnException();
    const short = SHORT.exec(new URL(request.url).pathname);
    if (short && (request.method === "GET" || request.method === "HEAD")) return shortLink(short[1], env);
    const path = new URL(request.url).pathname;
    const ua = request.headers.get("user-agent") || "";
    const pl = PAGE_LINK.exec(path);
    if (pl && (request.method === "GET" || request.method === "HEAD")) return pageLink(pl[1], env, ua);
    const vision = VISION.exec(path);
    if (vision && (request.method === "GET" || request.method === "HEAD")) return visionCard(vision[1], ctx);
    if (path === "/og-default.jpg" && /whatsapp/i.test(ua)) return fetch(new Request(new URL("/og-default-wide.jpg", request.url), request));
    const res = await fetch(request);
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
