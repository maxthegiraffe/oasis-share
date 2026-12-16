import{a2 as Q,R as J,r as c,j as t,a3 as j,a4 as E,a5 as U,b as N,a6 as ee,a7 as ae,a8 as te,a9 as ie,f as oe,H as q,F as ne}from"./lapis-BfytgwyC.js";import{R as re}from"./Remote1Checkout-MYQcxyWT.js";import"./fallEventsConfig-MFfvuTaE.js";import"./CheckoutInputs-CkWmd-B7.js";const _="ai-virtual",$=(i,a)=>({label:i,photo:!1,fields:a}),se={hero:$("The opening (the eyebrow line ends with the date, time and Live on Zoom, set in code; call and call_sub = Call Gigi beside Reserve and in the bubble at the bottom right)",{eyebrow:"Virtual Claude Code Bootcamp",headline:"Automate the headaches.",grad_line:"Run the business.",sub:"Your own team of agents, working by 3pm.",lede:"One day on Zoom with Benza Maman, the #1 AI instructor on Udemy. No technical background needed.",reserve:"Reserve your seat",price_note:"Set up with Gigi before the day",guarantee:"Build a working agent by 3pm, or your money back.",call:"Call Gigi",call_sub:"Free 10-minute AI Discovery call"}),day:$("The day (the stamp, Friday 9am, is set in code)",{title:"Six hours, live on Zoom.",h1:"Learn Claude Code",h2:"Install Agent OS",h3:"Connect your tools",h4:"Build your agents",h5:"Test them on real work",h6:"Keep building after today"}),faq:$("Questions",{q1:"Where does it happen?",a1:"On Zoom. The link arrives the week before. It’s a small room, cameras on.",q2:"Do I need to be technical?",a2:"No. Gigi sets everything up with you before the day, and the team is there the moment you get stuck.",q3:"Is it recorded?",a3:"Yes. The recording and your build files are yours for a year.",q4:"What if it doesn’t work for me?",a4:"If you don’t have at least one agent running in your business by the end of the day, email gigi@grateful.gg and we’ll refund you in full.",q5:"Can I pay over time?",a5:"Yes. Choose 2 monthly payments at checkout: half today, half in 30 days."}),footer:$("The footer",{sign:"AI School · Grateful Labs"})};function pe(i){const a={};for(const[e,r]of Object.entries(se)){const s=i&&typeof i=="object"&&i[e]||{};a[e]=Object.fromEntries(Object.entries(r.fields).map(([l,d])=>{const p=typeof s[l]=="string"?s[l].trim():"";return[l,p||d]}))}return a}const be=`.b7w{--ink:#08263a;--ink2:#2c4a5e;--cta:#08263a;--on-cta:#fff;--sun:#ffd34d;--card:#fff;--line:rgba(8,38,58,.14);--rad:16px;
  --display:"Bricolage Grotesque","Helvetica Neue",Arial,sans-serif;--body:"Hanken Grotesk","Helvetica Neue",Arial,sans-serif;
  position:relative;isolation:isolate;color:var(--ink);font:400 17px/1.5 var(--body);-webkit-font-smoothing:antialiased;overflow-x:clip;min-height:100vh;background:#bfe6fb}
.b7w *,.b7w *::before,.b7w *::after{box-sizing:border-box}
.b7w :where(p,h1,h2,h3,ol,ul,dl,dd,figure,blockquote){margin:0}
.b7w :where(ol,ul){padding:0;list-style:none}
.b7w button{font:inherit;color:inherit}
.b7w img,.b7w video{display:block;max-width:100%}
.b7w :focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:4px}
.b7w h1,.b7w h2,.b7w h3,.b7w-d{font-family:var(--display);font-weight:700;letter-spacing:-.03em;line-height:.98;font-variation-settings:"opsz" 96;text-wrap:balance}
.b7w p{text-wrap:pretty}
.b7w-pad{padding-inline:max(20px,env(safe-area-inset-left,0px)) max(20px,env(safe-area-inset-right,0px))}
.b7w-wrap{max-width:1240px;margin:0 auto}

/* The sky, behind everything */
.b7w-sky{position:fixed;inset:0;z-index:-2;pointer-events:none}
.b7w-sky i{position:absolute;inset:0;opacity:0;transition:opacity 1.1s ease}
.b7w-sky i.on{opacity:1}
.b7w-sky .s0{background:linear-gradient(#8fd2f7,#d9f1fd)}
.b7w-sky .s1{background:linear-gradient(#f7c98b,#ffe9c4)}
.b7w-sky .s2{background:linear-gradient(#071631,#16325c)}
.b7w-sky .s3{background:linear-gradient(#ffc9b5,#ffeed8)}
.b7w-sky .s4{background:linear-gradient(#ffd79a,#fff0d2)}
.b7w-sky .s5{background:linear-gradient(#f2704a,#ffc36a)}
.b7w-sky .s6{background:linear-gradient(#a9dcf8,#eef9ff)}
.b7w-sun{position:fixed;left:0;top:0;z-index:-1;width:clamp(110px,16vw,260px);aspect-ratio:1;border-radius:50%;background:var(--sun);pointer-events:none;transition:transform 1.6s cubic-bezier(.4,0,.2,1)}

/* Buttons */
.b7w-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5em;border:0;cursor:pointer;background:var(--cta);color:var(--on-cta)!important;text-decoration:none;font-weight:600;font-size:18px;line-height:1;padding:1em 1.4em;border-radius:999px;white-space:nowrap;transition:filter .2s ease,transform .16s ease-out}
.b7w-btn:active{transform:scale(.97)}
@media(hover:hover) and (pointer:fine){.b7w-btn:hover{filter:brightness(1.18)}}
.b7w-btn.sm{font-size:15px;padding:.85em 1.2em}
.b7w-link{background:none;border:0;padding:0;cursor:pointer;font-weight:600;font-size:15px;text-decoration:underline;text-underline-offset:.2em;color:inherit}

/* Opening */
.b7w-hero{display:flex;flex-direction:column;padding-block:12px clamp(14px,2.5svh,28px)}
.b7w-top{display:flex;justify-content:space-between;align-items:center;gap:12px;font-weight:600;font-size:15px}
.b7w-brand{display:flex;align-items:center;gap:10px}
.b7w-hgrid{display:grid;grid-template-columns:6fr 5fr;gap:clamp(20px,3vw,48px);align-items:stretch;padding-top:clamp(12px,2.5svh,28px)}
.b7w-hcopy{display:flex;flex-direction:column;justify-content:center;min-width:0}
.b7w-seat{font-family:var(--display);font-weight:600;font-size:clamp(18px,2.6svh,26px);letter-spacing:-.01em;margin-bottom:clamp(6px,1.4svh,14px)}
.b7w-when{font-size:clamp(16px,2.6svh,26px);font-weight:600;letter-spacing:-.01em}
.b7w-hero h1{font-size:min(4.9vw,10.4svh);margin-top:clamp(4px,1svh,10px);font-weight:800;line-height:1.04;text-wrap:balance}
.b7w-hero h1 span{display:block;text-wrap:balance}
.b7w-word{display:inline-block!important;white-space:nowrap;transition:opacity .35s ease,transform .35s ease}
.b7w-word.out{opacity:0;transform:translateY(.12em)}
.b7w-hsub{margin-top:clamp(8px,1.8svh,18px);font-family:var(--display);font-weight:600;font-size:clamp(20px,3.6svh,38px);letter-spacing:-.02em;line-height:1.1;max-width:30ch}
.b7w-offer{margin-top:clamp(14px,2.6svh,26px)}
.b7w-offer p{font-size:clamp(17px,2.4svh,22px);line-height:1.3;max-width:36ch}
.b7w-acts{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;margin-top:clamp(10px,1.8svh,16px)}
.b7w-guar{display:block;margin-top:10px;font-size:15px;font-weight:500}
.b7w-note{margin-top:6px;font-size:15px;font-style:italic;opacity:.85}
.b7w-price{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin-top:10px}
.b7w-price b{font-family:var(--display);font-size:clamp(28px,4.2svh,40px);letter-spacing:-.02em;line-height:1}
.b7w-price s{opacity:.6;font-size:18px}
.b7w-price small{font-size:14px;font-weight:600}
.b7w-price.b7w-lockin{display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:14px;row-gap:4px}
.b7w-price.b7w-lockin b.b7w-lockin-amt{grid-row:1 / span 2;font-size:clamp(56px,9.5svh,92px);line-height:.88}
.b7w-lockin-say{font-size:clamp(16px,2.3svh,20px);font-weight:700;line-height:1.2}
.b7w-lockin-rate{font-size:14px;line-height:1.35}
.b7w-lockin-rate s{font-size:inherit;opacity:.6}

/* Scenes */
.b7w-scene{padding-block:clamp(36px,6.5svh,72px)}
.b7w-stamp{font-size:clamp(52px,10vw,160px)}
.b7w-line{margin-top:14px;font-family:var(--display);font-weight:500;letter-spacing:-.015em;font-size:clamp(21px,2.2vw,32px);line-height:1.2;max-width:30ch}
.b7w-pic{margin-top:clamp(18px,4svh,40px);width:100%;aspect-ratio:3/2;object-fit:cover;border-radius:var(--rad)}
.b7w-act{display:grid;grid-template-columns:7fr 5fr;gap:clamp(16px,3vw,44px);align-items:end}
.b7w-act.flip{grid-template-columns:5fr 7fr}
.b7w-act.flip .b7w-pic{order:2}
@media(min-width:861px){.b7w-act{align-items:stretch;margin-top:clamp(14px,3svh,28px)}.b7w-act .b7w-pic{aspect-ratio:16/9;margin-top:0}.b7w-blks{display:flex;flex-direction:column}.b7w-blks>*{flex:1}}
.b7w-blks{display:grid;gap:12px}
.b7w-blk{background:rgba(255,255,255,.72);border-radius:var(--rad);padding:18px 20px}
.b7w-blk small{display:block;font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;opacity:.7}
.b7w-blk b{display:block;margin-top:4px;font-family:var(--display);font-size:21px;letter-spacing:-.015em;line-height:1.15}
.b7w-blk p{margin-top:6px;font-size:16px;line-height:1.45;color:var(--ink2)}
.b7w-r{text-align:right}
.b7w-r .b7w-line{margin-left:auto}

/* The week before: Gigi and Benza */
.b7w-gigi{display:grid;grid-template-rows:auto 1fr;background:var(--card);border-radius:var(--rad);overflow:hidden}
.b7w-gigi .b7x-box{border-radius:0}
.b7w-gigitxt{padding:20px 22px 24px}
.b7w-kick{font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.75}
.b7w-gigitxt h3{margin-top:8px;font-size:clamp(23px,2.1vw,30px);line-height:1.12;font-weight:600;letter-spacing:-.02em}
.b7w-value{display:inline-block;margin-top:12px;background:var(--sun);font-weight:700;font-size:15px;padding:.45em .85em;border-radius:999px}
.b7w-gigitxt p{margin-top:12px;color:var(--ink2);font-size:16.5px}
.b7w-benza{display:flex;flex-direction:column;gap:clamp(14px,2.5svh,22px)}
.b7w-benza .big{font-family:var(--display);font-weight:500;letter-spacing:-.015em;font-size:clamp(21px,2vw,29px);line-height:1.2}
.b7w-tv{position:relative;display:block;aspect-ratio:16/9;overflow:hidden;border-radius:var(--rad);background:#05151f;text-decoration:none}
.b7w-tv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.b7w-play{position:absolute;right:clamp(12px,2vw,24px);bottom:clamp(12px,2vw,24px);display:flex;align-items:center;gap:.6em;background:var(--cta);color:#fff;font-weight:600;line-height:1;padding:1em 1.3em;border-radius:999px}
.b7w-play svg{width:.8em;height:.8em;fill:currentColor}

/* Claude Code, an extension of your brain */
.b7w-brain{background:rgba(255,255,255,.82);border-radius:28px;padding:clamp(24px,4vw,56px)}
.b7w-brain h2{font-size:clamp(40px,5.6vw,84px);max-width:14ch}
.b7w-brain .b7w-ps{display:grid;grid-template-columns:1fr 1fr;gap:16px clamp(20px,3vw,44px);margin-top:clamp(18px,3vw,30px);font-size:18px;color:var(--ink2)}
.b7w-pts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:clamp(22px,3vw,36px)}
.b7w-pts li{border-top:2px solid var(--ink);padding-top:14px}
.b7w-pts span{font-weight:700;font-size:14px;opacity:.6}
.b7w-pts b{display:block;margin-top:4px;font-family:var(--display);font-size:22px;letter-spacing:-.015em;line-height:1.15}
.b7w-pts p{margin-top:6px;font-size:16px;color:var(--ink2)}
.b7w-bgigi{display:flex;align-items:center;gap:14px;margin-top:clamp(20px,3vw,30px);padding:14px 18px;border-radius:var(--rad);background:#fff7d6}
.b7w-bgigi img{width:56px;height:56px;border-radius:50%;object-fit:cover;object-position:50% 18%;background:#fde6da;flex:none}
.b7w-bgigi p{font-weight:600;font-size:17px}
.b7w-quotes{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}

/* A face beside a quote */
.b7w-q{display:grid;grid-template-columns:84px minmax(0,1fr);gap:16px;align-items:start;padding:16px;background:#fff;border-radius:var(--rad)}
.b7w-q blockquote{font-size:16.5px;line-height:1.45}
.b7w-q cite{display:block;margin-top:8px;font-style:normal;font-weight:700;font-size:13px;letter-spacing:.05em;text-transform:uppercase;opacity:.7}
.b7w-por{position:relative;display:block;width:84px;height:104px;padding:0;border:0;border-radius:12px;overflow:hidden;background:#d9eaf4;cursor:pointer}
.b7w-por img{width:100%;height:100%;object-fit:cover;object-position:50% var(--fy,24%)}
.b7w-por i{position:absolute;right:6px;bottom:6px;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.95);display:grid;place-items:center}
.b7w-por i::before{content:"";margin-left:2px;border-left:7px solid var(--ink);border-top:5px solid transparent;border-bottom:5px solid transparent}
span.b7w-por{cursor:default}
.b7w-por.gigi{background:linear-gradient(160deg,#fde6da,#f6c6ae)}
.b7w-por.gigi img{transform:scale(1.9);transform-origin:43% 18%;mix-blend-mode:multiply}

/* Saturday night */
.b7w-night{position:relative;height:150svh;color:#fff}
.b7w-night::before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(7,22,49,0),#071631 18%,#16325c 82%,rgba(22,50,92,0));z-index:-1}
.b7w-nin{position:sticky;top:0;min-height:100svh;display:flex;flex-direction:column;justify-content:center;padding-block:clamp(30px,6svh,70px);overflow:hidden}
.b7w-stars{position:absolute;inset:0;pointer-events:none;z-index:-1;background-image:radial-gradient(1.5px 1.5px at 12% 18%,#fff 98%,transparent),radial-gradient(1px 1px at 26% 42%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 41% 12%,#fff 98%,transparent),radial-gradient(1px 1px at 58% 30%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 73% 16%,#fff 98%,transparent),radial-gradient(1px 1px at 86% 38%,#fff 98%,transparent),radial-gradient(1px 1px at 18% 66%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 66% 58%,#fff 98%,transparent),radial-gradient(1px 1px at 92% 70%,#fff 98%,transparent)}
.b7w-moon{position:absolute;right:9vw;top:12svh;width:clamp(64px,8vw,120px);aspect-ratio:1;border-radius:50%;background:#f4f7ff;z-index:-1;box-shadow:0 0 60px rgba(244,247,255,.35)}
@keyframes b7w-pulse{50%{opacity:.35;transform:scale(.8)}}

/* The graduates */
.b7w-h2{font-size:clamp(40px,6.2vw,100px)}
.b7w-sub{margin-top:12px;font-size:18px;max-width:40em;color:var(--ink2)}
.b7w-films{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:clamp(8px,.9vw,14px);margin-top:clamp(20px,4svh,40px)}
.b7w-film{min-width:0}
.b7w-fv{position:relative;width:100%;aspect-ratio:3/4;overflow:hidden;border-radius:var(--rad);background:#05151f;cursor:pointer}
.b7w-fv img,.b7w-fv video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% var(--fy,24%)}
.b7w-fv video{opacity:0;transition:opacity .2s}
.b7w-film.on .b7w-fv video{opacity:1}
.b7w-fp{position:absolute;left:10px;bottom:10px;display:flex;align-items:center;gap:.5em;border:0;cursor:pointer;background:var(--cta);color:#fff!important;font-weight:600;font-size:14px;line-height:1;padding:.8em 1em;border-radius:999px}
.b7w-fp svg{width:.8em;height:.8em;fill:currentColor}
.b7w-who{margin-top:8px;font-size:15px;line-height:1.3}
.b7w-who b{display:block;font-weight:700}
.b7w-cap{margin-top:8px;font-size:15px;line-height:1.35;min-height:2.7em}
.b7w-cap span{opacity:.35;transition:opacity .15s}
.b7w-cap span.s,.b7w-cap span.n{opacity:1}
.b7w-fq{margin-top:8px;font-size:15px;line-height:1.35;font-style:italic}
.b7w-more{margin-top:18px}

/* What you get, the 60+ agents */
.b7w-h2b{margin-top:clamp(30px,5.5svh,56px);font-size:clamp(30px,3.6vw,52px)}
.b7w-gets{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:clamp(22px,4svh,40px)}
.b7w-gets .b7w-q h3{font-size:20px;line-height:1.2;font-weight:600;letter-spacing:-.015em}
.b7w-gets .b7w-q blockquote{margin-top:8px;color:var(--ink2)}
.b7w-gets .b7w-q .gnote{margin-top:8px;font-size:15px;color:var(--ink2)}
.b7w-cats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:clamp(22px,4svh,40px)}
.b7w-cats li{background:rgba(255,255,255,.85);border-radius:var(--rad);padding:18px;display:flex;flex-direction:column}
.b7w-cats h3{font-size:21px;font-weight:600;letter-spacing:-.015em;line-height:1.15}
.b7w-cats p{margin-top:8px;font-size:15px;line-height:1.45;color:var(--ink2);flex:1}
.b7w-cats small{display:block;margin-top:12px;font-weight:700;font-size:14px}
.b7w-total{margin-top:14px;background:var(--ink);color:#fff;border-radius:var(--rad);padding:clamp(18px,2.5vw,28px)}
.b7w-total b{font-family:var(--display);font-size:clamp(28px,3.4vw,44px);letter-spacing:-.025em;line-height:1.05;margin-right:.3em}
.b7w-total span{font-size:18px}
.b7w-total p{margin-top:10px;font-size:14px;opacity:.75;max-width:60em}

/* Reserve, at sunset */
.b7w-box{display:grid;grid-template-columns:7fr 5fr;gap:clamp(20px,4vw,60px);margin-top:clamp(20px,4svh,40px);align-items:start}
.b7w-card{background:#fff;border-radius:var(--rad);padding:clamp(18px,2.2vw,30px)}
.b7w-card h2{font-size:clamp(28px,2.8vw,40px)}
.b7w-card .b7w-sub{margin-top:8px;font-size:16px}
.b7w-inc li{padding-block:10px;border-top:1px solid var(--line);line-height:1.35;font-size:16.5px}
.b7w-inc li:first-child{border-top:0;padding-top:0}
.b7w-inc h3{font-size:24px;margin-bottom:12px;font-weight:700}
.b7w-faq{margin-top:20px}
.b7w-faq details{border-top:1px solid rgba(8,38,58,.28);padding-block:12px 14px}
.b7w-faq details:last-child{border-bottom:1px solid rgba(8,38,58,.28)}
.b7w-faq summary{cursor:pointer;list-style:none;font-weight:700;display:flex;justify-content:space-between;gap:12px}
.b7w-faq summary::-webkit-details-marker{display:none}
.b7w-faq summary::after{content:"+";font-size:1.3em;line-height:1;transition:transform .2s ease-out}
.b7w-faq details[open] summary::after{transform:rotate(45deg)}
.b7w-faq p{margin-top:6px;max-width:54ch;font-size:16px}

/* Monday */
.b7w-after{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:clamp(22px,4svh,40px)}
.b7w-after .b7w-card{padding:0;overflow:hidden;display:flex;flex-direction:column}
.b7w-after img.media{width:100%;aspect-ratio:16/10;object-fit:cover}
.b7w-after .txt{padding:20px 22px 24px}
.b7w-after h3{font-size:clamp(24px,2.2vw,32px);font-weight:700}
.b7w-after p{margin-top:8px;color:var(--ink2)}
.b7w-mon .b7w-btn{margin-top:clamp(22px,4svh,40px)}

/* Gigi's box (GigiRise) */
.b7x-box{position:relative;aspect-ratio:5/4;border-radius:20px 20px 0 0;background:radial-gradient(120% 90% at 50% 100%,#ffe48a 0%,#fff1c2 45%,#fffaf0 100%)}
.b7x-clip{position:absolute;inset:-46% 0 0 0;overflow:hidden;pointer-events:none}
.b7x-rise{position:absolute;left:50%;bottom:0;width:78%;transform:translate(-50%,78%);transition:transform 1.5s cubic-bezier(.16,1,.3,1) .1s}
.b7x-box.in .b7x-rise{transform:translate(-50%,0)}
/* Monday's two cards: Gigi's box matches the photo beside it, and she still fits it whole */
.b7w-after .b7x-box{aspect-ratio:16/10}
.b7w-after .b7x-rise{width:61%}
.b7x-rise video{display:block;width:100%;aspect-ratio:1;object-fit:contain}

/* Always-there Reserve, and where you are in the weekend */
.b7w-now{position:fixed;left:max(16px,env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:30;background:var(--ink);color:#fff;padding:13px 18px;border-radius:999px;font-weight:600;font-size:15px;opacity:0;transition:opacity .2s ease,background-color .2s,color .2s;pointer-events:none}
.b7w-now.show{opacity:1}
.b7w-now.dark{background:#fff;color:var(--ink)}
.b7w-pill{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:30;box-shadow:0 6px 24px rgba(5,21,31,.25);transition:opacity .2s ease,transform .2s ease-out}
.b7w-pill.dark{background:#fff;color:var(--ink)!important}
.b7w-pill.away,.b7w-stick.away{opacity:0;pointer-events:none;transform:translateY(12px)}
.b7w-stick{display:none}
/* Hero: one line on top */
.b7w-eyebrow{display:flex;align-items:center;gap:10px;font-weight:600;font-size:clamp(13px,1.25vw,16px);letter-spacing:-.005em}
/* Benza: his film in a hide patch, with his name and credentials on its edges */
.b7w-teach{min-width:0;align-self:center}
.b7w-teachfig{position:relative}
.b7w-patchback{position:absolute;inset:0 -8px -8px 8px;background:var(--terra,#b0532f);opacity:.9;clip-path:url(#b7wPatch);transform:rotate(1.2deg)}
.b7w-patch{position:relative;display:block;aspect-ratio:16/10;overflow:hidden;background:#2a1c12;clip-path:url(#b7wPatch)}
.b7w-patch>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.b7w-patch iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.b7w-patchhit{position:absolute;inset:0;border:0;padding:0;background:transparent;cursor:pointer}
.b7w-hear{position:absolute;left:50%;bottom:26%;display:inline-flex;align-items:center;gap:.5em;white-space:nowrap;color:#fff;background:rgba(24,14,8,.62);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:.5em .95em;border-radius:999px;font:400 clamp(18px,2vw,27px)/1 var(--display);opacity:0;transform:translate(-50%,10px);transition:opacity .5s ease,transform .5s ease}
.b7w-hear.show{opacity:1;transform:translate(-50%,0)}
.b7w-hear svg{width:1em;height:1em;fill:currentColor}
.b7w-teachfoot{position:relative;z-index:2;display:flex;align-items:flex-end;gap:8px;margin-top:clamp(-40px,-5svh,-28px);padding-inline:6px}
.b7w-plaque{flex:none;display:flex;flex-direction:column;gap:2px;background:var(--card,#fff);padding:.55em .95em .65em;border-radius:14px 16px 18px 12px;transform:rotate(-1.4deg);box-shadow:0 10px 26px -12px rgba(70,38,12,.5)}
.b7w-plaque small{font-size:clamp(11px,.95vw,13px);font-weight:600;color:var(--ink2);letter-spacing:.02em}
.b7w-plaque b{font:400 clamp(22px,2.5vw,34px)/1 var(--display);letter-spacing:-.01em}
.b7w-creds{flex:1;min-width:0;list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px}
.b7w-creds li{background:var(--card,#fff);color:var(--ink);font-weight:600;font-size:clamp(12.5px,1.05vw,14.5px);line-height:1.2;padding:.5em .85em;border-radius:999px;box-shadow:0 8px 20px -12px rgba(70,38,12,.55)}
/* Saturday and Sunday: one tight row each */
.b7w-day{display:grid;grid-template-columns:minmax(0,8fr) minmax(0,4fr);gap:clamp(12px,1.6vw,22px);align-items:stretch}
.b7w-day.flip{grid-template-columns:minmax(0,4fr) minmax(0,8fr)}
.b7w-day .b7w-stamp{font-size:clamp(38px,5.6vw,80px)}
.b7w-day .b7w-blks{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:clamp(12px,2svh,18px)}
.b7w .b7w-day .b7w-pic{margin:0;aspect-ratio:auto;width:100%;height:0;min-height:100%;object-fit:cover}
/* The team: walk out with + the 60+ agents, in one */
.b7w-tq{display:flex;align-items:center;gap:12px;margin-top:clamp(12px,2svh,20px)}
.b7w-tq blockquote{font:400 clamp(17px,1.65vw,22px)/1.2 var(--display);letter-spacing:-.01em}
.b7w-tq cite,.b7w-team cite,.b7w-around cite{display:block;margin-top:6px;font:600 12.5px/1.3 var(--body);font-style:normal;color:var(--ink2);letter-spacing:.01em}
.b7w-team{list-style:none;margin:clamp(12px,2svh,18px) 0 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.b7w-team>li{display:flex;flex-direction:column;background:var(--card);border:var(--hair,1px solid var(--line));box-shadow:var(--lift,none);border-radius:var(--rad);padding:clamp(12px,1.2vw,16px)}
.b7w-team h3{font-size:clamp(19px,1.7vw,23px);font-weight:400;line-height:1.1;letter-spacing:-.012em}
.b7w-team small{align-self:flex-start;margin-top:8px;background:#f3dfb7;color:#5a2f12;font-weight:700;font-size:12.5px;line-height:1;padding:.42em .7em;border-radius:999px}
.b7w-team p{margin-top:8px;font-size:15px;line-height:1.35;color:var(--ink2)}
.b7w-team figure{margin-top:auto;padding-top:12px;display:flex;flex-direction:column;gap:8px}
.b7w-team blockquote{font-size:14.5px;line-height:1.35;font-style:italic}
.b7w-team .b7w-por,.b7w-around .b7w-por{width:46px;height:46px;flex:none}
.b7w-tq .b7w-por{width:52px;height:52px;flex:none}
.b7w-expand{display:inline-flex;align-items:center;gap:.5em;margin-top:12px;background:var(--card);color:var(--ink);border:var(--hair,1px solid var(--line));border-radius:999px;padding:.7em 1.15em;font:600 15px/1 var(--body);cursor:pointer}
.b7w-expand svg{width:12px;height:12px;transition:transform .2s ease}
.b7w-expand.open svg{transform:rotate(180deg)}
.b7w-aroundt{margin-top:clamp(20px,3.2svh,32px);font-size:clamp(22px,2.2vw,30px);font-weight:400;letter-spacing:-.012em}
.b7w-around{list-style:none;margin:12px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.b7w-around>li{display:flex;gap:12px;background:var(--card);border:var(--hair,1px solid var(--line));box-shadow:var(--lift,none);border-radius:var(--rad);padding:clamp(12px,1.2vw,16px)}
.b7w-around h3{font-size:16.5px;font-weight:600;font-family:var(--body);line-height:1.25;letter-spacing:-.005em}
.b7w-around blockquote{margin-top:6px;font-size:14.5px;line-height:1.35;font-style:italic;color:var(--ink2)}
.b7w-tnote{margin-top:12px;font-size:13.5px;line-height:1.4;color:var(--ink2);max-width:70ch}
/* Meet Gigi: right before the payment; her light follows what she says */
.b7w-mg{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(16px,3vw,48px);align-items:center}
.b7w-mgfig{position:relative;aspect-ratio:1;max-width:min(100%,62svh);margin-inline:auto;width:100%;background:radial-gradient(60% 55% at 45% 55%,rgba(255,236,190,.85),rgba(255,236,190,0) 72%)}
.b7w-mgfig video{display:block;width:100%;height:100%;object-fit:contain}
@property --eye{syntax:'<color>';inherits:true;initial-value:#2fd36b}
.b7w-eye{position:absolute;left:43.3%;top:20.7%;width:4.8%;aspect-ratio:1;transform:translate(-50%,-50%) scale(calc(1 + var(--lv,0) * .4));border-radius:50%;background:radial-gradient(circle,#fff 0 16%,var(--eye) 44%,transparent 74%);opacity:0;transition:--eye .6s ease,opacity .4s ease;pointer-events:none}
.b7w-eye.on{opacity:1;filter:drop-shadow(0 0 calc(3px + var(--lv,0) * 9px) var(--eye)) drop-shadow(0 0 calc(9px + var(--lv,0) * 22px) var(--eye))}
.b7w-mgtxt h3{margin-top:clamp(10px,1.8svh,18px);font-size:clamp(23px,2.4vw,34px);line-height:1.14;font-weight:400;letter-spacing:-.012em}
.b7w-mgtxt p{margin-top:12px;color:var(--ink2);font-size:17px}
.b7w-mgtxt .b7w-btn{margin-top:clamp(14px,2.4svh,22px)}
.b7w-mglive{margin-top:clamp(14px,2.4svh,22px);background:var(--card);border:var(--hair,1px solid var(--line));border-radius:var(--rad);padding:14px 16px;max-width:560px}
.b7w-mglive p{margin:0;color:var(--ink);font-size:16.5px;line-height:1.38;max-height:9.8em;overflow:auto}
.b7w-mglive a{display:inline-block;margin-top:6px;font-weight:600;text-decoration:underline}
.b7w-mgrow{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px}
.b7w-mgess{display:inline-flex;align-items:center;gap:7px;font-weight:600;font-size:14px}
.b7w-mgess i{width:11px;height:11px;border-radius:50%;box-shadow:0 0 10px currentColor;transition:background-color .6s ease}
/* Meet Gigi: bottom right, above the Reserve pill or bar once those show */
.b7w-meet{--ink:#08263a;--line:rgba(8,38,58,.14);color:#08263a;position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:35;transition:bottom .2s ease,opacity .2s ease,transform .2s ease}
.b7w-meet.up{bottom:calc(84px + env(safe-area-inset-bottom,0px))}
.b7w-meet.away{opacity:0;pointer-events:none;transform:translateY(12px)}
.b7w-meetav{display:block;width:46px;height:46px;border-radius:50%;overflow:hidden;background:#fde6da;flex:none}
.b7w-meetav img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 18%;transform:scale(2.1);transform-origin:50% 16%}
.b7w-meetbtn{display:flex;align-items:center;gap:10px;padding:6px 16px 6px 6px;border:0;border-radius:999px;background:#fff;color:var(--ink);font:600 15px/1 var(--body);box-shadow:0 8px 28px rgba(5,21,31,.24);cursor:pointer}
.b7w-meetcard{display:flex;align-items:flex-start;gap:12px;width:min(340px,calc(100vw - 32px));padding:12px;border-radius:var(--rad);background:#fff;color:var(--ink);box-shadow:0 8px 28px rgba(5,21,31,.24)}
.b7w-meetav.on{box-shadow:0 0 0 3px var(--eye,var(--sun));transition:box-shadow .5s ease}
.b7w-meettxt{flex:1;min-width:0;font-size:15.5px;line-height:1.35}
.b7w-meettxt p{max-height:8.2em;overflow:auto}
.b7w-meettxt a{display:inline-block;margin-top:6px;font-weight:600;text-decoration:underline}
.b7w-meetend{flex:none;border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--ink);font:600 13px/1 var(--body);padding:.5em .8em;cursor:pointer}
@media (prefers-reduced-motion:reduce){.b7w-meet{transition:none}.b7w-eye,.b7w-eye::before{transition:none}}
.b7w-foot{padding-block:24px 30px;font-size:14px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px}
.b7w-gigichat{padding-block:40px}

@media(max-width:860px){
  .b7w{font-size:16.5px}
  .b7w-top .b7w-btn{display:none}
  .b7w-hgrid{grid-template-columns:1fr;gap:clamp(12px,2svh,18px)}
  .b7w-when{font-size:clamp(15px,4.3vw,18px)}
  .b7w-hero h1{font-size:min(10.6vw,6.6svh)}
  .b7w-hsub{font-size:clamp(20px,3.3svh,28px)}
  .b7w-mg,.b7w-around,.b7w-day,.b7w-day.flip,.b7w-day .b7w-blks{grid-template-columns:1fr}
  .b7w .b7w-day .b7w-pic{height:auto;min-height:0;aspect-ratio:16/9}
  .b7w-team{grid-template-columns:repeat(2,minmax(0,1fr))}
  .b7w-teachfoot{flex-wrap:wrap}
  .b7w-creds{flex:1 1 100%;justify-content:flex-start}
  .b7w-mgfig{max-width:min(82%,46svh)}
  .b7w-act,.b7w-act.flip,.b7w-box,.b7w-after,.b7w-quotes,.b7w-brain .b7w-ps{grid-template-columns:1fr}
  .b7w-act.flip .b7w-pic{order:0}
  .b7w-acts .b7w-btn{width:100%}
  .b7w-pts{grid-template-columns:1fr}
  .b7w-cats{grid-template-columns:1fr 1fr}
  .b7w-gets{grid-template-columns:1fr}
  .b7w-films{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:-20px;padding-inline:20px;scrollbar-width:none}
  .b7w-films::-webkit-scrollbar{display:none}
  .b7w-film{flex:0 0 66vw;scroll-snap-align:center}
  .b7w-night{height:auto}
  .b7w-nin{position:relative;min-height:110svh}
  .b7w-now,.b7w-pill{display:none}
  .b7w-r{text-align:left}
  .b7w-r .b7w-line{margin-left:0}
  .b7w-stick{display:flex;position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:30;align-items:center;justify-content:space-between;gap:10px;background:var(--ink);color:#fff;padding:8px 8px 8px 16px;border-radius:14px;font-size:14px;line-height:1.15;font-weight:600;box-shadow:0 6px 24px rgba(5,21,31,.25);transition:opacity .2s ease,transform .2s ease-out}
  .b7w-stick .b7w-btn{background:var(--sun);color:var(--ink)!important}
  .b7w-foot{padding-bottom:96px}
}
@media(max-width:520px){.b7w-cats{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.b7w-sky i,.b7w-sun,.b7w-word,.b7w-btn,.b7x-rise,.b7w-pill,.b7w-stick{transition:none}}
${Q}`,f="/bootcamp/b7w/looks/hide/hide.svg";function le(){const i=J.createElement;return i("div",{className:"b7wh-deco","aria-hidden":"true"},i("i",{className:"hide"}),i("i",{className:"grain"}))}const de=`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..700&family=Young+Serif&display=swap');
.b7w.b7w-hide{--ink:#2a1c12;--ink2:#5b4535;--cta:#9b4224;--on-cta:#fff8ec;--sun:#efc27c;--card:#fffaf1;--line:rgba(74,46,22,.16);--rad:10px;
  --ochre:#c98d34;--terra:#b0532f;--acacia:#3f5a35;--cream:#f7eedd;--hair:1px solid rgba(74,46,22,.16);
  --lift:0 1px 0 rgba(255,255,255,.75) inset,0 22px 44px -30px rgba(70,38,12,.42),0 2px 6px -2px rgba(70,38,12,.10);
  --display:"Young Serif",Georgia,"Times New Roman",serif;--body:"DM Sans","Helvetica Neue",Arial,sans-serif;
  font-family:var(--body);font-synthesis:none}
.b7w-hide h1,.b7w-hide h2,.b7w-hide h3,.b7w-hide .b7w-d{font-weight:400;letter-spacing:-.018em;line-height:1.02;font-variation-settings:normal}
.b7w-hide :focus-visible{outline-color:var(--terra)}


/* The hide, low on the screen like long grass, and the grain of good paper */
.b7wh-deco{position:fixed;inset:0;z-index:-1;pointer-events:none}
.b7wh-deco i{position:absolute;inset:0}
.b7wh-deco .hide{background:#7a4a1f;opacity:.07;
  -webkit-mask:url(${f}) center bottom/cover no-repeat,linear-gradient(transparent 38%,#000 92%);-webkit-mask-composite:source-in;
  mask:url(${f}) center bottom/cover no-repeat,linear-gradient(transparent 38%,#000 92%);mask-composite:intersect;transition:opacity 1.1s ease}
.b7w-hide:has(.b7w-sky .s5.on) .b7wh-deco .hide{opacity:.12}
.b7w-hide:has(.b7w-sky .s2.on) .b7wh-deco .hide{opacity:0}
.b7wh-deco .grain{opacity:.32;mix-blend-mode:multiply;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .3 0 0 0 0 .15 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}

/* The sun: low, large, cut from three papers, each lifting off the one below */
.b7w-hide .b7w-sun{width:clamp(150px,25vw,410px);background:radial-gradient(circle at 50% 30%,#fae3b4,#f5d396 70%);
  box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 40px 80px -30px rgba(120,58,16,.38),0 4px 14px rgba(120,58,16,.12);
  outline:1px solid rgba(122,74,31,.22);outline-offset:clamp(10px,1.4vw,22px);translate:0 14vh;transition:transform 1.6s cubic-bezier(.4,0,.2,1),translate 1.6s cubic-bezier(.4,0,.2,1)}
.b7w-hide .b7w-sun::before,.b7w-hide .b7w-sun::after{content:"";position:absolute;border-radius:50%}
.b7w-hide .b7w-sun::before{inset:13%;background:radial-gradient(circle at 50% 28%,#f6d08e,#f1c077 75%);box-shadow:0 14px 26px -10px rgba(120,55,14,.36),0 1px 0 rgba(255,255,255,.5) inset}
.b7w-hide .b7w-sun::after{inset:29%;background:radial-gradient(circle at 50% 28%,#f2bd72,#eeb466 75%);box-shadow:0 12px 22px -10px rgba(120,52,12,.4),0 1px 0 rgba(255,255,255,.45) inset}
.b7w-hide:has(.b7w-sky .s0.on) .b7w-sun{translate:-5vw 20vh}
.b7w-hide:has(.b7w-sky .s5.on) .b7w-sun{translate:0 8vh}

/* Buttons and links */
.b7w-hide .b7w-btn{font-weight:600;letter-spacing:.005em;box-shadow:0 1px 0 rgba(255,255,255,.22) inset,0 10px 22px -12px rgba(110,40,14,.6)}
.b7w-hide .b7w-link{text-decoration-thickness:1px;text-decoration-color:rgba(42,28,18,.45)}
@media(hover:hover) and (pointer:fine){.b7w-hide .b7w-btn:hover{filter:none;background:#86371c}.b7w-hide .b7w-link:hover{text-decoration-color:currentColor}}

/* Opening */
.b7w-hide .b7w-brand{font-weight:500;letter-spacing:.01em}
.b7w-hide .b7w-when{font-weight:500;letter-spacing:.005em}
.b7w-hide .b7w-hero h1{font-size:min(7.3vw,13.4svh);font-weight:400;letter-spacing:-.025em}
.b7w-hide .b7w-word{color:var(--terra)}
.b7w-hide .b7w-hsub{font-weight:400;letter-spacing:-.01em;max-width:34ch}
.b7w-hide .b7w-seat{font-weight:400}
.b7w-hide .b7w-guar{font-weight:400;color:var(--ink2)}
.b7w-hide .b7w-price b{font-weight:400}

/* Photos: warmed a touch, a hairline frame and a soft real shadow */
.b7w-hide .b7w-strip img,.b7w-hide .b7w-pic,.b7w-hide .b7w-tv,.b7w-hide .b7w-fv,.b7w-hide .b7w-por{border-radius:var(--rad);filter:sepia(.1) saturate(.96) contrast(1.02);
  box-shadow:0 0 0 1px rgba(74,46,22,.14),0 24px 46px -30px rgba(70,38,12,.5)}
.b7w-hide .b7w-tv img,.b7w-hide .b7w-fv img,.b7w-hide .b7w-por img{filter:none}

/* Scenes */
.b7w-hide .b7w-stamp{letter-spacing:-.028em}
.b7w-hide .b7w-line{font-weight:400;letter-spacing:-.005em;color:var(--ink)}
.b7w-hide .b7w-h2{letter-spacing:-.026em}
.b7w-hide .b7w-scene .b7w-wrap>.b7w-stamp::after,.b7w-hide .b7w-scene .b7w-wrap>.b7w-h2::after{content:"";display:block;width:64px;height:1px;margin-top:clamp(12px,2svh,20px);background:currentColor;opacity:.32}
.b7w-hide .b7w-r .b7w-stamp::after{margin-left:auto}
.b7w-hide .b7w-blk,.b7w-hide .b7w-card,.b7w-hide .b7w-gigi,.b7w-hide .b7w-q,.b7w-hide .b7w-cats li,.b7w-hide .b7w-brain{background:var(--card);border:var(--hair);box-shadow:var(--lift)}
.b7w-hide .b7w-blk small,.b7w-hide .b7w-kick,.b7w-hide .b7w-q cite{color:#8a4b22;opacity:1;letter-spacing:.1em;font-size:12px}
.b7w-hide .b7w-blk b,.b7w-hide .b7w-pts b{font-weight:400;font-size:22px;letter-spacing:-.01em}

/* The week before */
.b7w-hide .b7w-gigitxt h3{font-weight:400;letter-spacing:-.012em}
.b7w-hide .b7w-value{background:#f3dfb7;color:#5a2f12;border:1px solid rgba(138,75,34,.28);font-weight:600}
.b7w-hide .b7w-benza .big{font-weight:400;letter-spacing:-.008em}
.b7w-hide .b7w-tv{background:#2a1c12}
.b7w-hide .b7w-play,.b7w-hide .b7w-fp{background:rgba(255,248,236,.94);color:var(--ink)!important;box-shadow:0 8px 20px -10px rgba(0,0,0,.5);backdrop-filter:blur(6px)}
.b7w-hide .b7x-box{background:radial-gradient(120% 90% at 50% 100%,#f0c47e 0%,#f7e2bb 46%,#fcf5e8 100%)}
.b7w-hide .b7w-por.gigi,.b7w-hide .b7w-bgigi img{background:linear-gradient(160deg,#f8e4c8,#eec29a)}

/* Saturday night: the hide in faint gold, a paper moon */
.b7w-hide .b7w-night{color:#fbf3e3}
.b7w-hide .b7w-nin::before{content:"";position:absolute;inset:0;z-index:-1;background:#d9a75a;opacity:.055;
  -webkit-mask:url(${f}) center/cover no-repeat,radial-gradient(ellipse 90% 70% at 70% 100%,#000,transparent 75%);-webkit-mask-composite:source-in;
  mask:url(${f}) center/cover no-repeat,radial-gradient(ellipse 90% 70% at 70% 100%,#000,transparent 75%);mask-composite:intersect}
.b7w-hide .b7w-stars{opacity:.7}
.b7w-hide .b7w-moon{background:radial-gradient(circle at 38% 34%,#fffaf0,#efe3c9 70%);box-shadow:0 0 0 1px rgba(255,248,236,.25),0 0 90px rgba(240,220,180,.22);outline:1px solid rgba(255,248,236,.18);outline-offset:14px}

/* The graduates */
.b7w-hide .b7w-sub{color:var(--ink2)}
.b7w-hide .b7w-fv{background:#2a1c12}
.b7w-hide .b7w-who b{font-weight:600}

/* The agents, and the dark card under them */
.b7w-hide .b7w-cats h3{font-weight:400}
.b7w-hide .b7w-cats small{color:#8a4b22;font-weight:600}
.b7w-hide .b7w-total{position:relative;overflow:hidden;isolation:isolate;background:linear-gradient(160deg,#2f4428,#22331f);color:#fbf3e3;border:1px solid rgba(255,248,236,.08);box-shadow:var(--lift)}
.b7w-hide .b7w-total::before{content:"";position:absolute;inset:0;z-index:-1;background:#e3b468;opacity:.09;
  -webkit-mask:url(${f}) right center/auto 260% no-repeat,linear-gradient(90deg,transparent 35%,#000);-webkit-mask-composite:source-in;
  mask:url(${f}) right center/auto 260% no-repeat,linear-gradient(90deg,transparent 35%,#000);mask-composite:intersect}
.b7w-hide .b7w-total b{font-weight:400;color:#f6d79e}
.b7w-hide .b7w-total p{opacity:.85}

/* What you get */
.b7w-hide .b7w-gets .b7w-q h3{font-weight:400;font-size:21px}

/* Reserve, at dusk */
.b7w-hide #register .b7w-card{box-shadow:0 1px 0 rgba(255,255,255,.75) inset,0 30px 60px -34px rgba(80,30,8,.55)}
.b7w-hide .b7w-inc li{border-top:var(--hair)}
.b7w-hide .b7w-inc h3{font-weight:400}
.b7w-hide .b7w-faq details{border-top:1px solid rgba(42,28,18,.3)}
.b7w-hide .b7w-faq details:last-child{border-bottom:1px solid rgba(42,28,18,.3)}
.b7w-hide .b7w-faq summary{font-weight:600}

/* Monday, and Claude Code */
.b7w-hide .b7w-after h3{font-weight:400}
.b7w-hide .b7w-after img.media{filter:sepia(.1) saturate(.96)}
.b7w-hide .b7w-brain{border-radius:16px}
.b7w-hide .b7w-pts li{border-top:1px solid rgba(42,28,18,.4)}
.b7w-hide .b7w-pts span{font-family:var(--display);font-weight:400;font-size:15px;color:#8a4b22;opacity:1}
.b7w-hide .b7w-bgigi{background:#f6e6c6;border:1px solid rgba(138,75,34,.18)}

/* Always-there Reserve */
.b7w-hide .b7w-now{background:rgba(42,28,18,.92);backdrop-filter:blur(6px)}
.b7w-hide .b7w-now.dark{background:#fbf3e3}
.b7w-hide .b7w-pill.dark{background:#fbf3e3}
.b7w-hide .b7w-stick{background:#2a1c12}
.b7w-hide .b7w-stick .b7w-btn{background:#efc27c;color:var(--ink)!important}
.b7w-hide .b7w-foot{color:var(--ink2)}

@media(max-width:860px){
  .b7w-hide .b7w-hero h1{font-size:min(13.6vw,8.4svh)}
  .b7w-hide:has(.b7w-sky .s0.on) .b7w-sun{translate:0 0}
  .b7w-hide .b7w-sun{translate:0 6vh}
  .b7w-hide .b7w-r .b7w-stamp::after{margin-left:0}
}
@media (prefers-reduced-motion:reduce){.b7w-hide .b7w-sun,.b7wh-deco .hide{transition:none}}

/* Reserve buttons and the turning word: a dark button in a moving rainbow ring, with an aura (Max, 2026-11-05) */
.b7w.b7w-hide .b7w-btn,.b7w.b7w-hide .b7w-btn:hover{color:#fff!important;font-weight:700;border:3px solid transparent;
  background:linear-gradient(#2a1c12,#2a1c12) padding-box,linear-gradient(90deg,#ff3b6b,#ff8a1f,#ffd21f,#2fd36b,#1fb6ff,#6a5cff,#d14dff,#ff3b6b) border-box;background-size:100% 100%,200% 100%;animation:b7cRing 3.5s linear infinite,b7cAura 3.5s linear infinite}
.b7w.b7w-hide .b7w-word{background-clip:text;-webkit-background-clip:text;color:transparent;-webkit-text-fill-color:transparent;padding:0 .04em .12em 0;margin-bottom:-.12em;
  background-image:linear-gradient(90deg,#be123c,#c2410c,#b45309,#15803d,#0369a1,#4338ca,#7e22ce,#be123c);background-size:200% 100%;filter:drop-shadow(0 0 7px rgba(255,255,255,.75));animation:b7cRingW 3.5s linear infinite}
@keyframes b7cRing{to{background-position:0 0,-200% 0}}
@keyframes b7cRingW{to{background-position:-200% 0}}
@keyframes b7cAura{0%,100%{box-shadow:0 0 24px rgba(255,59,107,.65)}25%{box-shadow:0 0 24px rgba(255,210,31,.65)}50%{box-shadow:0 0 24px rgba(31,182,255,.7)}75%{box-shadow:0 0 24px rgba(209,77,255,.7)}}
@media (prefers-reduced-motion:reduce){.b7w.b7w-hide .b7w-btn,.b7w.b7w-hide .b7w-word{animation:none}}

/* The checkout, cleaner: same form and logic (Bootcamp5Checkout), only its look. It writes inline styles, hence the !important */
.b7w-paywhen{margin-top:4px;font-size:15px;font-weight:600;color:var(--ink2)}
.b7w-pay .bc4n-pill{background:none!important;color:var(--terra)!important;border:0!important;box-shadow:none!important;padding:0!important;font:600 14px/1.2 var(--body)!important;letter-spacing:0!important;text-transform:none!important;text-decoration:underline;text-underline-offset:3px;min-height:0!important}
.b7w-pay>div:has(>.bc4n-pill){flex-direction:row!important;align-items:baseline!important;gap:10px!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:0!important;margin:10px 0 14px!important}
.b7w-pay>div:has(>.bc4n-pill) p{font-size:14px!important;line-height:1.35!important;color:var(--ink2)!important}
.b7w-pay .space-y-4>*{margin-top:0!important}
.b7w-pay .space-y-4{display:flex;flex-wrap:wrap;column-gap:18px;row-gap:12px}
.b7w-pay .space-y-4>div,.b7w-pay .space-y-4>fieldset{flex:1 1 100%;min-width:0}
.b7w-pay .sm\\:col-span-2{grid-column:auto}
.b7w-pay label>span:first-child{font-size:13px!important;margin-bottom:4px!important}
.b7w-pay input:not(.sr-only){min-height:44px!important;padding:.5em .8em!important;background:#fff!important;border:1px solid var(--line)!important;border-radius:10px!important;box-shadow:none!important}
.b7w-pay input:not(.sr-only):focus{border-color:var(--ink)!important}
.b7w-pay label>span.mt-1\\.5{font-size:12.5px!important;margin-top:4px!important}
.b7w-pay fieldset:has(div>label:only-child)>legend,.b7w-pay fieldset:has(div>label:only-child)>p{display:none}
.b7w-pay fieldset>div{background:#fff!important;border:1px solid var(--line)!important;border-radius:10px!important}
.b7w-pay .space-y-4>button{display:inline-block!important;min-height:0!important;margin:0!important;padding:0!important;font:500 14px/1.3 var(--body)!important;color:var(--ink2)!important;text-decoration:underline;text-underline-offset:3px}
.b7w-pay .pt-2{padding-top:2px!important}
.b7w-pay fieldset label{padding-inline:12px!important}
.b7w-pay fieldset label input:checked+span{border-color:var(--ink)!important}
.b7w-pay fieldset label input:checked+span>span{background:var(--ink)!important}
.b7w-pay .space-y-4>button{text-decoration-color:currentColor!important}
.b7w-pay .pt-2>button{color:#fff!important;font-weight:700!important;border:3px solid transparent!important;border-radius:999px!important;background:linear-gradient(#2a1c12,#2a1c12) padding-box,linear-gradient(90deg,#ff3b6b,#ff8a1f,#ffd21f,#2fd36b,#1fb6ff,#6a5cff,#d14dff,#ff3b6b) border-box!important;background-size:100% 100%,200% 100%!important;animation:b7cRing 3.5s linear infinite,b7cAura 3.5s linear infinite}
.b7w-pay .pt-2>p{font-size:12.5px!important;color:var(--ink2)!important}
.b7w-pay>.b7w-guar{margin-top:4px;text-align:center;font-size:13px;color:var(--ink2)}
@media (prefers-reduced-motion:reduce){.b7w-pay .pt-2>button{animation:none}}
@media(max-width:520px){.b7w-pay>div:has(>.bc4n-pill){flex-wrap:wrap}}

/* Become a / Claude Code / the turning word: three lines, sized to the column and the screen's height */
.b7w.b7w-hide .b7w-hero h1{font-size:min(6.6vw,12.4svh);line-height:1.02}
@media(max-width:860px){.b7w.b7w-hide .b7w-hero h1{font-size:min(14.6vw,8.2svh)}}


/* Saturday: your tools plug in, then your first routine switches on */
.b7w .b7w-satstamp{font-size:clamp(38px,5.6vw,80px)}
.b7w-satb{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,3.4fr) minmax(0,4fr);gap:clamp(10px,1.4vw,18px);align-items:stretch;margin-top:clamp(12px,2svh,20px)}
.b7w-satstep{display:flex;flex-direction:column;background:var(--card);border:var(--hair,1px solid var(--line));box-shadow:var(--lift,none);border-radius:var(--rad);padding:clamp(14px,1.4vw,20px)}
.b7w-satstep small{font-size:12.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#8a4b22}
.b7w-satstep b{margin-top:5px;font:400 clamp(21px,1.9vw,27px)/1.12 var(--display);letter-spacing:-.012em}
.b7w-satstep p{margin-top:auto;padding-top:10px;font-size:15.5px;line-height:1.4;color:var(--ink2)}
.b7w-plugs{display:flex;align-items:center;margin-top:14px}
.b7w-plugs ul{list-style:none;margin:0;padding:0;display:grid;gap:7px}
.b7w-plugs li{position:relative;width:max-content;background:#f3dfb7;color:#5a2f12;font-weight:600;font-size:13.5px;line-height:1;padding:.5em .7em;border-radius:999px;opacity:.35;transition:opacity .4s ease;transition-delay:calc(.35s + var(--i) * .55s)}
.b7w-plugs li i{position:absolute;left:100%;top:50%;width:clamp(26px,5vw,90px);height:2px;background:linear-gradient(90deg,#b0532f,#b0532f);transform:scaleX(0);transform-origin:left;transition:transform .45s ease;transition-delay:calc(.35s + var(--i) * .55s)}
.b7w-satb.in .b7w-plugs li{opacity:1}
.b7w-satb.in .b7w-plugs li i{transform:scaleX(1)}
.b7w-plugcore{margin-left:clamp(32px,5.6vw,100px);display:grid;place-items:center;text-align:center;padding:4px;width:clamp(58px,5.4vw,74px);aspect-ratio:1;border-radius:50%;background:#2a1c12;color:#fbf3e3;font:400 clamp(14px,1.2vw,17px)/1 var(--display);transition:box-shadow .6s ease 1.9s}
.b7w-satb.in .b7w-plugcore{box-shadow:0 0 0 4px #f5d396,0 0 26px 6px rgba(245,190,90,.8)}
.b7w-satfig{position:relative;min-height:clamp(200px,32svh,300px)}
.b7w-satfig .b7w-patchback{inset:0 -6px -6px 6px}
.b7w-satfig .b7w-patch{position:absolute;inset:0;aspect-ratio:auto}
.b7w-satfig .b7w-patch img{object-position:40% 40%}
.b7w-switch{display:flex;align-items:center;gap:12px;margin-block:auto;padding-top:12px}
.b7w-switchtrack{position:relative;flex:none;width:92px;height:48px;border-radius:999px;background:#d9cdb9;transition:background .4s ease 2.5s,box-shadow .5s ease 2.5s}
.b7w-switchtrack i{position:absolute;left:4px;top:4px;width:40px;height:40px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(40,20,5,.35);transition:transform .4s cubic-bezier(.3,1.5,.5,1) 2.5s}
.b7w-satb.in .b7w-switchtrack{background:#2fa45c;box-shadow:0 0 22px rgba(47,211,107,.7)}
.b7w-satb.in .b7w-switchtrack i{transform:translateX(44px)}
.b7w-switchword{font:400 clamp(20px,1.9vw,27px)/1.05 var(--display);opacity:.35;transition:opacity .4s ease 2.7s}
.b7w-satb.in .b7w-switchword{opacity:1}
@media (prefers-reduced-motion:reduce){.b7w-plugs li,.b7w-plugs li i,.b7w-plugcore,.b7w-switchtrack,.b7w-switchtrack i,.b7w-switchword{transition:none}}
@media(max-width:860px){.b7w-satb{grid-template-columns:1fr}.b7w-satfig{min-height:0;aspect-ratio:16/10}}

/* Sunday's count: the rest of your agents go live */
.b7w-deploy{margin-block:auto;padding-top:12px;display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:12px;row-gap:8px}
.b7w-deploynum{font:400 clamp(46px,4.6vw,66px)/1 var(--display);letter-spacing:-.02em;color:var(--terra);font-variant-numeric:tabular-nums;min-width:1.5em}
.b7w-deployword{font:400 clamp(18px,1.6vw,23px)/1.1 var(--display)}
.b7w-deploybar{grid-column:1/3;height:8px;border-radius:99px;background:#efe2c8;overflow:hidden}
.b7w-deploybar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ff3b6b,#ff8a1f,#ffd21f,#2fd36b,#1fb6ff,#6a5cff,#d14dff)}
.b7w-deploy.full .b7w-deploybar{box-shadow:0 0 16px rgba(47,211,107,.6)}
/* The first checkout, before the graduates */
.b7w-payrow{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:clamp(16px,3vw,48px);align-items:stretch}
.b7w-payside{position:relative;min-height:clamp(260px,40svh,420px)}
.b7w-payside .b7w-patchback{inset:0 -8px -8px 8px}
.b7w-payside .b7w-patch{position:absolute;inset:0;aspect-ratio:auto}
.b7w-payside .b7w-patch img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
/* What comes with your seat */
.b7w-seat{margin-top:clamp(16px,3svh,28px)}
.b7w-seat h3{font:400 clamp(30px,3.6vw,52px)/1.04 var(--display);letter-spacing:-.015em}
.b7w-seat ul{list-style:none;margin:clamp(12px,2svh,18px) 0 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.b7w-seat li{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;min-height:clamp(150px,22svh,200px);background:var(--card);border:var(--hair,1px solid var(--line));box-shadow:var(--lift,none);border-radius:calc(var(--rad) + 6px);padding:clamp(14px,1.5vw,20px)}
.b7w-seat li.wide{grid-column:span 2}
.b7w-seat b{font:400 clamp(30px,3.3vw,48px)/1 var(--display);letter-spacing:-.018em;color:var(--terra)}
.b7w-seat span{margin-top:8px;font:500 15.5px/1.35 var(--body);color:var(--ink2);max-width:34ch}
.b7w-seat .photo{background-size:cover;background-position:center 35%;border:0}
.b7w-seat .photo b{color:#fff}.b7w-seat .photo span{color:rgba(255,255,255,.9)}
.b7w-seat .spark b{background:linear-gradient(90deg,#be123c,#c2410c,#b45309,#15803d,#0369a1,#4338ca,#7e22ce);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.b7w-seat .gigi{background:radial-gradient(70% 120% at 85% 60%,#ffe7ad,#fff6e2 70%);padding-right:clamp(120px,14vw,190px)}
.b7w-seat .gigi img{position:absolute;right:clamp(4px,1vw,14px);bottom:-6%;width:clamp(120px,14vw,190px);aspect-ratio:1;object-fit:contain}
.b7w-seat .dark{background:#2a1c12;border:0}
.b7w-seat .dark::before{content:"";position:absolute;inset:0;background:#e3b468;opacity:.12;-webkit-mask:url(${f}) center/cover no-repeat;mask:url(${f}) center/cover no-repeat}
.b7w-seat .dark b{position:relative;color:#f5d396}.b7w-seat .dark span{position:relative;color:rgba(251,243,227,.85)}
.b7w-hide .b7w-box{grid-template-columns:minmax(0,7fr) minmax(0,5fr);margin-top:clamp(14px,2.6svh,24px)}
@media(max-width:860px){.b7w-payrow{grid-template-columns:1fr}.b7w-payside{min-height:0;aspect-ratio:16/10}.b7w-seat ul{grid-template-columns:repeat(2,minmax(0,1fr))}.b7w-seat li{min-height:130px}.b7w-hide .b7w-box{grid-template-columns:1fr}}

/* Sunday: the funnel into the CEO agent */
.b7w-ceo{display:block;width:100%;height:auto;margin-top:8px;overflow:visible}
.b7w-ceolab{font:600 12.5px var(--body);fill:#5a2f12}
.b7w-ceocore{font:400 13.5px var(--display);fill:#fbf3e3}
.b7w-gate{fill:#b0532f}
/* The team's headline: the hours, and what they are worth to you */
.b7w-hbh{font:400 clamp(44px,7.6vw,112px)/1 var(--display);letter-spacing:-.022em;text-wrap:balance}
.b7w-hbh em{font-style:normal;color:var(--terra)}
.b7w-hbcalc{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:clamp(14px,2.4vw,34px);margin-top:clamp(12px,2svh,20px);background:#2a1c12;color:#fbf3e3;border-radius:calc(var(--rad) + 6px);padding:clamp(14px,1.8vw,24px) clamp(16px,2.2vw,30px)}
.b7w-hbcalc label{display:flex;flex-direction:column;gap:4px;font-size:14.5px;line-height:1.2;color:rgba(251,243,227,.82)}
.b7w-hbcalc label strong,.b7w-hbsave strong{font:400 clamp(30px,3.2vw,46px)/1 var(--display);letter-spacing:-.015em;color:#f5d396;animation:b7wPop .22s ease-out}
.b7w-hbsave{margin:0;display:flex;flex-direction:column;gap:4px;font-size:14.5px;line-height:1.2;color:rgba(251,243,227,.82);text-align:right}
@keyframes b7wPop{from{transform:scale(1.07)}}
.b7w-hbcalc input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:30px;margin:0;background:transparent;cursor:pointer}
.b7w-hbcalc input[type=range]::-webkit-slider-runnable-track{height:10px;border-radius:99px;background:linear-gradient(90deg,#ff3b6b,#ff8a1f,#ffd21f,#2fd36b,#1fb6ff,#6a5cff,#d14dff)}
.b7w-hbcalc input[type=range]::-moz-range-track{height:10px;border-radius:99px;background:linear-gradient(90deg,#ff3b6b,#ff8a1f,#ffd21f,#2fd36b,#1fb6ff,#6a5cff,#d14dff)}
.b7w-hbcalc input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:30px;height:30px;margin-top:-10px;border-radius:50%;background:#fbf3e3;border:3px solid #2a1c12;box-shadow:0 0 0 2px #fbf3e3,0 4px 12px rgba(0,0,0,.5)}
.b7w-hbcalc input[type=range]::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#fbf3e3;border:3px solid #2a1c12;box-shadow:0 0 0 2px #fbf3e3,0 4px 12px rgba(0,0,0,.5)}
.b7w-hbcalc input[type=range]:focus-visible{outline:2px solid #f5d396;outline-offset:3px;border-radius:99px}
@media (prefers-reduced-motion:reduce){.b7w-hbcalc strong{animation:none}}
@media(max-width:860px){.b7w-hbcalc{grid-template-columns:1fr}.b7w-hbsave{text-align:left}}

/* Saturday night: the title, and one line that comes up as you scroll */
.b7w-nightline{margin-top:clamp(12px,2.6svh,26px);max-width:18ch;font:400 clamp(32px,5.4vw,78px)/1.06 var(--display);letter-spacing:-.018em;color:#f6d79e;opacity:0;transform:translateY(26px);transition:opacity .8s ease,transform .8s ease}
.b7w-nightline.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.b7w-nightline{transition:none}}
`;function ce(i,a){const e=`.b7w.b7w-hide.b7w-v-${i}`,r=a.shadow||"60,40,20",s=a.spectrum?`linear-gradient(90deg,${a.spectrum.join(",")})`:a.accent,l=o=>a.sky[o]||a.sky[0],d=`background:none;color:${a.accent};-webkit-text-fill-color:currentColor;`,p=a.spectrum?`border:2px solid transparent;background:linear-gradient(${a.btn},${a.btn}) padding-box,${s} border-box;background-size:100% 100%`:`border:0;background:${a.btn}`;return`${a.font?`@import url('${a.font}');`:""}
${e}{--ink:${a.ink};--ink2:${a.ink2};--cta:${a.btn};--on-cta:${a.btnInk};--sun:${a.chip};--card:${a.card};--line:${a.line};--rad:14px;
  --terra:${a.accent};--ochre:${a.accent};--hair:1px solid ${a.line};--display:${a.display};
  --lift:0 1px 2px rgba(${r},.04),0 16px 32px -26px rgba(${r},.3);background:${l(0)};color:${a.ink}}
${e} ::selection{background:${a.chip};color:${a.ink}}

/* One ground, or a few close tones of it: the sky no longer changes colour between sections */
${e} .b7w-sky i{transition:opacity 1.8s ease}
${[0,1,3,4,5,6].map(o=>`${e} .b7w-sky .s${o}{background:${l(o)}}`).join(`
`)}
${e} .b7w-sky .s2{background:${l(1)}}

/* The sun: one flat, faint disc that stays put, or none */
${a.sun?`${e} .b7w-sun{width:clamp(220px,30vw,480px);background:${a.sun.color};opacity:${a.sun.opacity};box-shadow:none;outline:0;translate:none;transition:opacity 1.2s ease;transform:translate(62vw,48svh)!important}
${e} .b7w-sun::before,${e} .b7w-sun::after{display:none}
@media(max-width:860px){${e} .b7w-sun{width:62vw;transform:translate(52vw,70svh)!important}}`:`${e} .b7w-sun{display:none}`}

/* The hide: tone on tone, or none. The grain of good paper stays */
${a.hide?`${e} .b7wh-deco .hide{background:${a.hide.color};opacity:${a.hide.opacity}!important}`:`${e} .b7wh-deco .hide{display:none}`}
${e} .b7wh-deco .grain{opacity:.16}
${e} .b7w-nin::before,${e} .b7w-total::before,${e} .b7w-seat .dark::before{display:none}

/* Buttons: one still colour. No ring moving, no aura */
${e} .b7w-btn,${e} .b7w-btn:hover{${p};color:${a.btnInk}!important;font-weight:600;animation:none;box-shadow:0 12px 24px -18px rgba(${r},.75)}
@media(hover:hover) and (pointer:fine){${e} .b7w-btn:hover{${a.spectrum?"filter:brightness(1.18)":`background:${a.btnHover}`}}}
${e} .b7w-pay .pt-2>button{${p.replace(/;/g,"!important;")}!important;color:${a.btnInk}!important;font-weight:600!important;animation:none!important;box-shadow:0 12px 24px -18px rgba(${r},.75)!important}
${e} .b7w-link{text-decoration-color:${a.line}}
${e} :focus-visible{outline-color:${a.accent}}

/* The turning word still turns, in one still colour */
${e} .b7w-word{${d}filter:none;animation:none;padding:0 .02em .1em 0;margin-bottom:-.1em}

/* Type: a size down, so the words stop shouting */
${e} h1,${e} h2,${e} h3,${e} .b7w-d{font-weight:${a.weight};font-variation-settings:${a.axes||"normal"};letter-spacing:${a.track||"-.018em"}}
${e} .b7w-hero h1{font-size:min(5.8vw,11svh);font-weight:${a.weight};line-height:1.05}
${e} .b7w-hsub{font-weight:${a.weight};font-variation-settings:${a.axes||"normal"};font-size:clamp(19px,3.2svh,30px);line-height:1.18;color:${a.ink}}
${e} .b7w-stamp,${e} .b7w-satstamp,${e} .b7w-h2,${e} .b7w-hbh,${e} .b7w-night .b7w-stamp,${e} #meet-gigi .b7w-stamp{font-size:clamp(36px,5vw,70px);font-weight:${a.weight}}
${e} .b7w-nightline{font-size:clamp(26px,3.6vw,50px);font-weight:${a.weight};color:${a.nightLine};max-width:22ch}
${e} .b7w-line,${e} .b7w-satstep b,${e} .b7w-seat h3,${e} .b7w-seat b,${e} .b7w-plaque b,${e} .b7w-switchword,${e} .b7w-deployword,${e} .b7w-deploynum,${e} .b7w-tq blockquote{font-weight:${a.weight};font-variation-settings:${a.axes||"normal"}}
${e} .b7w-seat h3{font-size:clamp(26px,3vw,42px)}
${e} .b7w-scene .b7w-wrap>.b7w-stamp::after,${e} .b7w-scene .b7w-wrap>.b7w-h2::after{display:none}
${e} .b7w-scene{padding-block:clamp(44px,8svh,96px)}
${e} .b7w-blk small,${e} .b7w-kick,${e} .b7w-q cite,${e} .b7w-cats small,${e} .b7w-satstep small,${e} .b7w-pts span{color:${a.mark}}
${e} .b7w-sub,${e} .b7w-guar,${e} .b7w-foot{color:${a.ink2}}

/* Photos: softened, one quiet shadow. The film keeps its shape only where a version says so */
${e} .b7w-strip img,${e} .b7w-pic,${e} .b7w-tv,${e} .b7w-fv,${e} .b7w-por{filter:${a.photo};box-shadow:0 0 0 1px ${a.line},0 18px 34px -28px rgba(${r},.45)}
${e} .b7w-tv img,${e} .b7w-fv img,${e} .b7w-por img{filter:none}
${e} .b7w-after img.media{filter:${a.photo}}
${e} .b7w-patch{filter:${a.photo}}
${a.blob?`${e} .b7w-patchback{background:${a.chip};opacity:.75;transform:none}`:`${e} .b7w-patchback{display:none}
${e} .b7w-patch{clip-path:none;border-radius:18px}`}
${e} .b7w-plaque{transform:none;background:${a.card};border-radius:12px;box-shadow:var(--lift)}
${e} .b7w-creds li{background:${a.card};box-shadow:none;border:var(--hair);font-weight:500}
${e} .b7w-por.gigi,${e} .b7w-bgigi img{background:${a.chip}}
${e} .b7w-bgigi{background:${a.chip};border:0}

/* Saturday: the tools plug in, the routine switches on. No glow */
${e} .b7w-team small,${e} .b7w-plugs li,${e} .b7w-value{background:${a.chip};color:${a.chipInk};border:0}
${e} .b7w-plugs li i{background:${a.accent}}
${e} .b7w-plugcore{background:${a.dark};color:${a.darkInk}}
${e} .b7w-satb.in .b7w-plugcore{box-shadow:0 0 0 3px ${a.chip}}
${e} .b7w-switchtrack{background:${a.chip}}
${e} .b7w-satb.in .b7w-switchtrack{background:${a.accent};box-shadow:none}

/* Saturday night: the sky itself turns. Dusk comes down out of the page, the words hold in the dark while it passes behind them,
   and dawn lifts into Sunday. The words only ever sit between the two fades, so they stay readable */
${e} .b7w-night{color:${a.nightInk};height:170svh}
${e} .b7w-night::before{background:linear-gradient(${a.nightSky})}
${e} .b7w-stars{opacity:.5;animation:none}
${e} .b7w-stars,${e} .b7w-stars *{animation:none}
${e} .b7w-moon{font-size:clamp(46px,5.6vw,80px);width:1em;right:clamp(28px,13vw,220px);top:22svh;background:none;outline:0;opacity:.92;box-shadow:inset -.27em .07em 0 0 ${a.moon};filter:drop-shadow(0 0 22px ${a.moonGlow})}
${e} .b7w-night .b7w-stamp{font-size:clamp(46px,7vw,104px)}
${e} .b7w-nightline{font-size:clamp(30px,4.3vw,60px);line-height:1.1;margin-top:clamp(12px,2.2svh,22px);transition:opacity 1.3s cubic-bezier(.16,1,.3,1),transform 1.3s cubic-bezier(.16,1,.3,1)}

/* Sunday: the funnel and the count, in one tone */
${e} .b7w-ceo circle[fill="#ff3b6b"],${e} .b7w-ceo circle[fill="#ff8a1f"],${e} .b7w-ceo circle[fill="#2fd36b"],${e} .b7w-ceo circle[fill="#1fb6ff"],${e} .b7w-ceo circle[fill="#d14dff"]{fill:${a.accent}}
${e} .b7w-ceo circle[fill="#c9a98a"]{fill:${a.chipDot||a.line}}
${e} .b7w-ceo circle[fill="#2a1c12"]{fill:${a.dark}}
${e} .b7w-ceo circle[stroke="#ffcf6b"]{display:none}
${e} .b7w-ceo circle[stroke^="url"]{stroke:${a.accent};stroke-width:2;stroke-dasharray:none}
${e} #b7wFunnel stop{stop-color:${a.accent}}
${e} .b7w-ceo path{stroke:${a.accent}}
${e} .b7w-gate{fill:${a.accent}}
${e} .b7w-ceolab{fill:${a.chipInk}}
${e} .b7w-ceocore{fill:${a.darkInk}}
${e} .b7w-deploybar{background:${a.chip}}
${e} .b7w-deploybar i{background:${s}}
${e} .b7w-deploy.full .b7w-deploybar{box-shadow:none}

/* The hours */
${e} .b7w-hbcalc{background:${a.dark};color:${a.darkInk}}
${e} .b7w-hbcalc label,${e} .b7w-hbsave{color:${a.darkInk};opacity:.86}
${e} .b7w-hbcalc label strong,${e} .b7w-hbsave strong{color:${a.darkGold};animation:none;font-weight:${a.weight}}
${e} .b7w-hbcalc input[type=range]::-webkit-slider-runnable-track{background:${a.spectrum?s:a.trackOnDark}}
${e} .b7w-hbcalc input[type=range]::-moz-range-track{background:${a.spectrum?s:a.trackOnDark}}
${e} .b7w-hbcalc input[type=range]::-webkit-slider-thumb{background:${a.card};border-color:${a.dark};box-shadow:0 0 0 2px ${a.card},0 4px 10px rgba(0,0,0,.3)}
${e} .b7w-hbcalc input[type=range]::-moz-range-thumb{background:${a.card};border-color:${a.dark};box-shadow:0 0 0 2px ${a.card},0 4px 10px rgba(0,0,0,.3)}
${e} .b7w-total{background:${a.dark};color:${a.darkInk}}
${e} .b7w-total b{color:${a.darkGold}}

/* Your seat */
${e} .b7w-seat b{color:${a.accent}}
${e} .b7w-seat .spark b{${d}}
${e} .b7w-seat .gigi{background:${a.card}}
${e} .b7w-seat .dark{background:${a.dark}}
${e} .b7w-seat .dark b{color:${a.darkGold}}
${e} .b7w-seat .dark span{color:${a.darkInk}}
${e} .b7w-seat .photo b{color:#fff}
${e} .b7x-box{background:${a.chip}}
${e} .b7w-mgfig{background:none}
${e} .b7w-pay .bc4n-pill{color:${a.accent}!important}
${e} .b7w-pay fieldset label span{--pi-pink:${a.btn};--pink:${a.btn}}
${e} .b7w-pay fieldset label input+span{border-color:${a.btn}!important}
${e} .b7w-pay fieldset label input+span>span{background:${a.btn}!important}

/* What floats: the time marker goes; Reserve and Meet Gigi stay, quieter */
${e} .b7w-now{display:none}
${e} .b7w-pill{box-shadow:0 12px 26px -16px rgba(${r},.7)}
${e} .b7w-pill.dark{${a.spectrum?`background:linear-gradient(${a.card},${a.card}) padding-box,${s} border-box`:`background:${a.card}`};color:${a.ink}!important}
${e} .b7w-stick{background:${a.dark};color:${a.darkInk}}
${e} .b7w-stick .b7w-btn{border:0;background:${a.card};color:${a.ink}!important;box-shadow:none}
${e} .b7w-meet{--ink:${a.ink};--line:${a.line};color:${a.ink}}
${e} .b7w-meetbtn,${e} .b7w-meetcard{background:${a.card};box-shadow:0 10px 24px -16px rgba(${r},.6)}

@media(max-width:860px){
  ${e} .b7w-hero h1{font-size:min(12.6vw,7.4svh)}
  ${e} .b7w-hsub{font-size:clamp(18px,2.9svh,25px)}
  ${e} .b7w-night{height:auto}
  ${e} .b7w-nin{min-height:130svh}
  ${e} .b7w-moon{top:calc(21% + 3svh);right:24px}
  ${e} .b7w-creds{padding-right:54px}
  ${e} .b7w-scene{padding-block:clamp(36px,6svh,64px)}
  ${e} .b7w-meetbtn{padding:4px;gap:0}
  ${e} .b7w-meetbtn>span:last-child{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
}
${a.extra||""}
`}const we=[[243,235,222,0],[229,220,213,.85],[170,158,165,1],[47,57,68,1]],ge=[[47,57,68,1],[140,160,172,1],[226,226,220,.85],[243,232,222,0]],R=(i,a,e,r=18)=>Array.from({length:r+1},(s,l)=>{const d=l/r,p=d*d*(3-2*d)*(i.length-1),o=Math.min(Math.floor(p),i.length-2),w=i[o].map((g,h)=>g+(i[o+1][h]-g)*(p-o));return`rgba(${w.slice(0,3).map(Math.round).join(",")},${w[3].toFixed(2)}) ${(a+(e-a)*d).toFixed(1)}%`}).join(","),he=ce("mist",{display:'"Young Serif",Georgia,"Times New Roman",serif',weight:400,sky:{0:"linear-gradient(#cfe0ea,#eef0ec)",1:"linear-gradient(#f4ebdc,#f7f2e6)",3:"linear-gradient(#f3e6dc,#f7f0e6)",4:"linear-gradient(#f4eadb,#f7f2e6)",5:"linear-gradient(#efdccb,#f5e9d9)",6:"linear-gradient(#d3e2ea,#f1f1ec)"},nightSky:`${R(we,0,25)},${R(ge,75,100)}`,moon:"#f1e8d6",moonGlow:"rgba(241,232,214,.38)",nightInk:"#f4efe6",nightLine:"#e0cda6",ink:"#2c2925",ink2:"#5a5550",mark:"#4f6472",accent:"#4a6a7d",btn:"#2f2a26",btnHover:"#3f3832",btnInk:"#fbf7ee",card:"#fbf9f3",line:"rgba(52,46,38,.13)",chip:"#ebe3d3",chipInk:"#4f4436",dark:"#2f3944",darkInk:"#f4efe6",darkGold:"#e0cda6",spectrum:["#b9735a","#c9a25c","#8fa181","#7f99a8","#a58aa0"],sun:{color:"#f3d389",opacity:.88},hide:{color:"#6d6a60",opacity:.035},blob:!0,photo:"saturate(.92)",shadow:"50,45,40"}),S=[[45,29,1],[84,40,1.05],[50,118,1.1],[8,12,.95],[74,8,1],[64,62,2.3],[10,14,.9]],fe="/ai/benza-hero.jpg",me="/bootcamp/b7w/agentic-wide-800.jpg",xe=()=>{var i;return typeof window<"u"&&!!((i=window.matchMedia)!=null&&i.call(window,"(prefers-reduced-motion: reduce)").matches)},ue=i=>String(i).padStart(2,"0");function B({src:i,alt:a,position:e="50% 25%"}){return t.jsxs("div",{className:"b7w-payside",children:[t.jsx("span",{className:"b7w-patchback","aria-hidden":"true"}),t.jsx("div",{className:"b7w-patch",children:t.jsx("img",{src:i,alt:a,loading:"eager",decoding:"async",style:{width:"100%",height:"100%",objectFit:"cover",objectPosition:e}})})]})}function ve({currentUser:i,edition:a,w:e,saved:r,checkout:s,config:l={}}){const{pageKey:d=_,showPrice:p=!0,side:o=null,stepLabel:w=n=>`Hour ${ue(n)}`,place:g="Zoom"}=l,h=(i==null?void 0:i.subscription_tier)==="infinite_giraffe"||(i==null?void 0:i.role)==="admin",[v,L]=c.useState({off:0,code:""}),C=a.retail-v.off,M=v.code==="GIRAFFE MEMBER",P=a.date.split(",")[0],O=a.time.split(" to ")[0],D=c.useMemo(()=>a.firstDay?{name:a.title,date:a.dateLong||a.date,dateISO:a.firstDay,timeStart:a.start||"",timeLabel:a.time,place:a.place||g,tz:"America/Los_Angeles"}:void 0,[a,g]),[z,H]=c.useState(0);c.useEffect(()=>{const n=[...document.querySelectorAll(".b7w [data-sky]")];if(!n.length||!("IntersectionObserver"in window))return;const b=new IntersectionObserver(u=>{u.forEach(y=>{y.isIntersecting&&H(Number(y.target.dataset.sky))})},{rootMargin:"-50% 0px -50% 0px"});return n.forEach(u=>b.observe(u)),()=>b.disconnect()},[]);const[m,F]=c.useState(!1),[x,W]=c.useState(!1);c.useEffect(()=>{let n=0;const b=()=>{cancelAnimationFrame(n),n=requestAnimationFrame(()=>{const u=document.getElementById("b7w-cta");F(u?u.getBoundingClientRect().bottom<0:window.scrollY>window.innerHeight*.8);const y=document.getElementById("register");if(y){const A=y.getBoundingClientRect();W(A.top<window.innerHeight*.7&&A.bottom>0)}})};return b(),window.addEventListener("scroll",b,{passive:!0}),window.addEventListener("resize",b),()=>{cancelAnimationFrame(n),window.removeEventListener("scroll",b),window.removeEventListener("resize",b)}},[]);const k=()=>{var n;return(n=document.getElementById("register"))==null?void 0:n.scrollIntoView({behavior:xe()?"auto":"smooth"})},I=t.jsxs("div",{className:"b7w-price",children:[v.off>0&&t.jsx("s",{children:j(a.retail)}),t.jsx("b",{children:j(C)}),t.jsx("small",{children:M?a.sale&&v.off>a.retail-a.giraffe?`Grateful Giraffe ${a.sale.name} rate`:"Grateful Giraffe rate":a.sale&&v.code===a.sale.name.toUpperCase()?`${a.sale.name} price, until midnight PT`:e.hero.price_note})]}),Y=typeof window<"u"&&window.innerWidth<=860,[V,Z,K]=z===0&&Y?[72,-3,1]:S[z]||S[0],X=!h&&!i,T=p?`${e.hero.reserve} · ${j(C)}`:e.hero.reserve,G=e.hero.note??e.hero.guarantee;return t.jsxs("div",{className:"b7w b7w-hide b7w-v-mist",children:[t.jsx("style",{children:be}),t.jsx("style",{children:de}),t.jsx("style",{children:he}),t.jsx(le,{}),t.jsx("div",{className:"b7w-sky","aria-hidden":"true",children:S.map((n,b)=>t.jsx("i",{className:`s${b}${b===z?" on":""}`},b))}),t.jsx("div",{className:"b7w-sun","aria-hidden":"true",style:{transform:`translate(${V}vw, ${Z}vh) scale(${K})`}}),t.jsx("header",{className:"b7w-hero b7w-pad","data-sky":"0",children:t.jsxs("div",{className:"b7w-wrap",style:{width:"100%",display:"contents"},children:[t.jsxs("div",{className:"b7w-top",children:[t.jsxs("p",{className:"b7w-eyebrow",children:[t.jsx(E,{size:24}),t.jsx("span",{children:[e.hero.eyebrow,a.date,a.time,a.location].filter(Boolean).join(" · ")})]}),t.jsx("button",{type:"button",className:"b7w-btn sm",onClick:k,children:e.hero.reserve})]}),t.jsxs("div",{className:"b7w-hgrid",children:[t.jsxs("div",{className:"b7w-hcopy",children:[t.jsxs("h1",{children:[e.hero.headline,t.jsx("br",{}),e.hero.grad_line]}),t.jsx("p",{className:"b7w-hsub",children:e.hero.sub}),t.jsxs("div",{className:"b7w-offer",children:[t.jsx("p",{children:e.hero.lede}),p&&I,t.jsxs("div",{className:"b7w-acts",children:[t.jsx("button",{type:"button",className:"b7w-btn",id:"b7w-cta",onClick:k,children:e.hero.reserve}),t.jsx(U,{w:e.hero}),X&&t.jsx("button",{type:"button",className:"b7w-link",onClick:()=>N.auth.redirectToLogin(window.location.pathname),children:"Giraffe? Sign in for your member rate"})]}),t.jsx("small",{className:"b7w-guar",children:G})]})]}),t.jsx(B,{src:fe,alt:"Benza Maman, smiling, teaching at a Grateful Giraffes event"})]})]})}),t.jsxs("main",{children:[t.jsx("section",{className:"b7w-scene b7w-pad","data-sky":"1",children:t.jsxs("div",{className:"b7w-wrap",children:[t.jsx("h2",{className:"b7w-stamp b7w-satstamp",children:[P,O].filter(Boolean).join(", ")}),t.jsx("p",{className:"b7w-line",children:e.day.title}),t.jsx("ol",{className:"b7w-pts",children:[1,2,3,4,5,6].map(n=>e.day[`h${n}`]&&t.jsxs("li",{children:[t.jsx("span",{children:w(n)}),t.jsx("b",{children:e.day[`h${n}`]})]},n))})]})}),e.proof&&t.jsx("section",{className:"b7w-scene b7w-pad","data-sky":"2",children:t.jsxs("div",{className:"b7w-wrap",children:[t.jsx("p",{className:"b7w-line",children:e.proof.benza}),t.jsxs("blockquote",{style:{margin:"18px 0 0",fontFamily:"var(--display)",fontSize:"clamp(22px,2.6vw,32px)",lineHeight:1.2,letterSpacing:"-.015em"},children:["“",e.proof.quote,"”",t.jsx("footer",{style:{marginTop:8,fontFamily:"inherit",fontSize:15,opacity:.65,letterSpacing:0},children:e.proof.quote_who})]})]})}),t.jsx("section",{className:"b7w-scene b7w-pad b7w-payat",id:"register",style:{scrollMarginTop:12},"data-sky":"6",children:t.jsxs("div",{className:"b7w-wrap b7w-payrow",children:[t.jsxs("div",{className:"b7w-card b7w-pay",children:[t.jsx("h2",{children:e.hero.reserve}),t.jsx("p",{className:"b7w-paywhen",children:[a.dateLong,a.time,a.location].filter(Boolean).join(" · ")}),p&&I,t.jsx("div",{children:s({onPromoChange:(n,b)=>L({off:n,code:b})})}),t.jsx("p",{className:"b7w-guar",children:G})]}),t.jsx(B,{src:(o==null?void 0:o.src)||me,alt:(o==null?void 0:o.alt)||"Benza Maman teaching live at his microphone",position:(o==null?void 0:o.position)||"50% 40%"})]})}),t.jsx("section",{className:"b7w-scene b7w-pad","data-sky":"5",children:t.jsx("div",{className:"b7w-wrap",children:t.jsx("div",{className:"b7w-faq",children:[1,2,3,4,5].map(n=>e.faq[`q${n}`]&&t.jsxs("details",{children:[t.jsx("summary",{children:e.faq[`q${n}`]}),t.jsx("p",{children:e.faq[`a${n}`]})]},n))})})}),t.jsx(ee,{pageKey:d,copy:r,facts:D})]}),t.jsxs("footer",{className:"b7w-foot b7w-pad",children:[t.jsxs("span",{children:[t.jsx(E,{size:20,style:{marginRight:8}}),e.footer.sign]}),t.jsxs("span",{children:[a.title," · ",a.shortDate," · ",g]})]}),t.jsx(ae,{w:e.hero,pic:te,raised:m&&!x,away:!m||x}),t.jsx("button",{type:"button",className:`b7w-btn b7w-pill${x||!m?" away":""}`,onClick:k,tabIndex:x||!m?-1:0,children:T}),t.jsxs("div",{className:`b7w-stick${x||!m?" away":""}`,children:[t.jsxs("span",{children:[a.shortDate," · ",g]}),t.jsx("button",{type:"button",className:"b7w-btn sm",onClick:k,tabIndex:x||!m?-1:0,children:T})]})]})}function je(){const[i,a]=c.useState(null),[e,r]=c.useState(!0),[s,l]=c.useState(null);ie(),c.useEffect(()=>{document.title="Virtual Claude Code Bootcamp · Friday, December 4 · AI School",N.entities.FallEventOverride.filter({event_key:_}).then(o=>{var w;return l(((w=o==null?void 0:o[0])==null?void 0:w.page_copy)||null)}).catch(()=>{}),(async()=>{try{const o=await N.auth.me(),w=ne(o),g=await Promise.race([w,new Promise(h=>setTimeout(()=>h(o),2500))]);a(g),w.then(h=>{h!==g&&a(h)})}catch{}r(!1)})()},[]);const d=c.useMemo(()=>pe(s),[s]);return e?t.jsx("div",{className:"min-h-screen flex items-center justify-center",style:{background:"#e4eaeb"},children:t.jsx(oe,{className:"w-6 h-6 animate-spin",style:{color:"rgba(44,41,37,.5)"}})}):t.jsx(ve,{currentUser:i,edition:q,w:d,saved:s,checkout:({onPromoChange:p})=>t.jsx(re,{theme:"paper",heading:!1,edition:q,basePrice:q.retail,currentUser:i,onPromoChange:p})})}export{je as default};
