const p=String.raw`
@import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Inter:wght@400;600;700&display=swap');
.bcp{
  --paper:#EDE6D8; --ink:#0F0F0F; --card:#12100E; --ink2:#5C574F; --ink3:#6B655C; --hair:#CFC6B4;
  --pink:#EC4899; --sand:#EAE4DA; --mute:#B9B1A2;
  --serif:ui-serif,"New York","Newsreader",Georgia,serif;
  --sans:-apple-system,BlinkMacSystemFont,"Inter",system-ui,sans-serif;
  --gut:clamp(20px,6vw,80px);
  background:var(--paper);color:var(--ink);font:400 17px/1.5 var(--sans);-webkit-font-smoothing:antialiased;
  min-height:100vh;overflow-x:clip;
}
.bcp-btn{appearance:none;-webkit-appearance:none;background:none;border:0;border-radius:0;padding:0;margin:0;font:inherit;color:inherit;text-align:inherit;cursor:pointer}
.bcp-col{max-width:1080px;margin:0 auto;padding-inline:var(--gut)}
.bcp-sec{padding-block:88px}
.bcp-pt0{padding-top:0}

.bcp-display{font-family:var(--serif);font-weight:500;font-size:clamp(40px,7.4vw,92px);line-height:1.06;letter-spacing:-.005em;margin:0}
.bcp-display.bcp-xl{font-size:clamp(46px,8.6vw,108px)}
.bcp-display em,.bcp-personal em{font-style:italic;font-weight:400}
.bcp-body{color:var(--ink2);font-size:clamp(17px,1.6vw,19px);line-height:1.5;margin:0;max-width:640px}
.bcp-body strong{color:var(--ink);font-weight:600}
.bcp-kick{font:600 12.5px/1.25 var(--sans);letter-spacing:.12em;text-transform:uppercase;margin:0 0 26px}
.bcp-kick b{display:flex;align-items:center;gap:10px;font-weight:600}
.bcp-kick b::before{content:"";width:9px;height:9px;background:var(--pink);flex:none}
.bcp-kick span{display:block;margin-top:6px;padding-left:19px;color:var(--ink2)}
.bcp-cta{display:inline-block;padding:10px 0 12px;font:700 clamp(19px,1.9vw,22px)/1.2 var(--sans);letter-spacing:-.005em;color:inherit;text-decoration:underline;text-decoration-color:var(--pink);text-decoration-thickness:4px;text-underline-offset:9px;cursor:pointer}
.bcp-lock{font:600 11.5px/1 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--ink2)}
.bcp-foot{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;border-top:1px solid var(--ink);margin-top:34px;padding-top:10px}
.bcp-ticks{list-style:none;margin:30px 0 0;padding:0;max-width:820px}
.bcp-ticks li{display:grid;grid-template-columns:36px 1fr;padding:15px 0;border-bottom:1px solid var(--hair);font-family:var(--serif);font-weight:500;font-size:clamp(20px,2.2vw,26px);line-height:1.3}
.bcp-ticks li:first-child{border-top:1px solid var(--hair)}
.bcp-ticks li::before{content:"\2713";font:600 clamp(18px,2vw,22px)/1.45 var(--sans)}
.bcp-ticks li.bcp-inc{font-style:italic;font-weight:400}

/* top bar (desktop) */
.bcp-top{position:sticky;top:0;z-index:40;background:rgba(237,230,216,.94);border-bottom:1px solid var(--hair);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.bcp-top .bcp-col{display:flex;justify-content:space-between;align-items:center;height:56px}
.bcp-top .bcp-cta{font-size:16px;padding:6px 0 8px;text-underline-offset:7px;text-decoration-thickness:3px}

/* 1. hero */
.bcp-band img{display:block;width:100%;max-width:none;height:clamp(300px,52vw,480px);object-fit:cover;object-position:50% 40%}
.bcp-hero{padding-top:44px}
.bcp-hero .bcp-display{margin-bottom:22px}
.bcp-personal{font-family:var(--serif);font-weight:500;font-size:clamp(26px,3.4vw,38px);line-height:1.15;margin:0 0 26px;max-width:860px}
.bcp-facts{display:grid;grid-template-columns:repeat(3,auto);justify-content:start;gap:0;margin:28px 0 0;border-top:1px solid var(--ink);border-bottom:1px solid var(--hair)}
.bcp-facts div{padding:12px 28px 12px 0}
.bcp-facts div+div{padding-left:28px;border-left:1px solid var(--hair)}
.bcp-facts small{display:block;font:600 11px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2);margin-bottom:6px}
.bcp-facts b{font-family:var(--serif);font-weight:500;font-size:20px}
.bcp-price{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 14px;margin-top:30px}
.bcp-price b{font-family:var(--serif);font-weight:500;font-size:clamp(44px,5vw,60px);line-height:1}
.bcp-price s{font-family:var(--serif);font-size:24px;color:var(--ink3)}
.bcp-price span{font:600 12px/1.3 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
.bcp-two{margin-top:12px}
.bcp-small-link{display:inline-block;margin-top:12px;color:var(--ink2);font-size:15px;text-decoration:underline;text-decoration-color:var(--hair);text-decoration-thickness:2px;text-underline-offset:5px}
.bcp-note{margin:12px 0 0;color:var(--ink2);font-size:15px;font-style:italic;max-width:640px}

/* the turn: "Become an AI Ninja", one word every 4 s, 3D Gigi dressed as it */
.bcp-hero h1{position:relative}
.bcp-turn{display:inline}
.bcp-char{position:absolute;right:0;bottom:.1em;width:clamp(60px,calc(100% - 6.3em),150px);aspect-ratio:1;transition:opacity .45s ease,transform .45s ease}
.bcp-char .c{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;background:transparent;-webkit-mask-image:radial-gradient(closest-side,#000 74%,transparent 100%);mask-image:radial-gradient(closest-side,#000 74%,transparent 100%)}
.bcp-char.out{opacity:0;transform:translateY(-.12em) scale(.9)}
.bcp-char.in .c{animation:bcpPop .7s cubic-bezier(.2,.9,.3,1.3) both}
@keyframes bcpPop{0%{opacity:0;transform:translateY(.18em) scale(.7)}100%{opacity:1;transform:none}}
.bcp-rot{display:inline-block}
.bcp-rot span{display:inline-block;transition:opacity .45s ease,transform .45s ease}
.bcp-rot span.out{opacity:0;transform:translateY(-.22em)}
.bcp-rot span.pre{opacity:0;transform:translateY(.22em);transition:none}
@media (prefers-reduced-motion:reduce){.bcp-char .c,.bcp-char,.bcp-rot span{animation:none!important;transition:none!important}}

/* 3. graduates: the ink card */
.bcp-ink{background:var(--card);color:var(--paper)}
.bcp-ink .bcp-kick span{color:var(--mute)}
.bcp-qmark{font-family:var(--serif);font-weight:500;font-size:clamp(90px,12vw,150px);line-height:.6;margin:10px 0 0;display:block;height:.5em}
.bcp-who{margin:22px 0 0;color:var(--mute);font-size:16px}
.bcp-row-label{margin:56px 0 0;font:600 12px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}
.bcp-row-label b{color:var(--paper);font-weight:600}
.bcp-reel{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-inline:var(--gut);gap:20px;margin:18px calc(-1 * var(--gut)) 0;padding:0 var(--gut) 10px;scrollbar-width:thin}
.bcp-story{flex:0 0 clamp(180px,22vw,230px);scroll-snap-align:start;display:block}
.bcp-story img{display:block;width:100%;max-width:none;height:auto;aspect-ratio:9/16;object-fit:cover;background:#2a2621}
.bcp-story .bc{display:block;margin-top:12px;font:600 11px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}
.bcp-story .n{display:block;margin-top:6px;font-family:var(--serif);font-weight:500;font-size:20px;line-height:1.2}
.bcp-story .r{display:block;color:var(--mute);font-size:14px;margin-top:2px}
.bcp-story .q{display:block;margin-top:10px;font-family:var(--serif);font-style:italic;font-size:17px;line-height:1.35;color:var(--sand)}
.bcp-story .w{display:inline-block;margin-top:12px;font:700 15px/1 var(--sans);text-decoration:underline;text-decoration-color:var(--pink);text-decoration-thickness:3px;text-underline-offset:6px}
.bcp-ink .bcp-foot{border-color:rgba(237,230,216,.5)}

/* 4-6. how it works, the two days, online vs the room */
.bcp-rows{margin-top:30px;border-top:1px solid var(--ink)}
.bcp-row{display:grid;grid-template-columns:clamp(70px,14vw,160px) 1fr;gap:20px;padding:22px 0;border-bottom:1px solid var(--hair)}
.bcp-row .k{font:600 12.5px/1.4 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
.bcp-row h3{margin:0;font-family:var(--serif);font-weight:500;font-size:clamp(22px,2.6vw,30px);line-height:1.2}
.bcp-row p{margin:8px 0 0;color:var(--ink2);max-width:640px}
.bcp-days{display:grid;grid-template-columns:1fr 1fr;gap:56px;margin-top:30px}
.bcp-day{border-top:1px solid var(--ink)}
.bcp-day .h{display:flex;justify-content:space-between;align-items:baseline;padding:12px 0;border-bottom:1px solid var(--hair)}
.bcp-day .h b{font-family:var(--serif);font-weight:500;font-size:clamp(26px,3vw,36px)}
.bcp-day .h span{font:600 12px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
.bcp-day .it{padding:16px 0;border-bottom:1px solid var(--hair)}
.bcp-day .it small{font:600 11.5px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
.bcp-day .it h4{margin:8px 0 6px;font-family:var(--serif);font-weight:500;font-size:22px;line-height:1.25}
.bcp-day .it p{margin:0;color:var(--ink2);font-size:16px}
.bcp-vs{margin-top:34px;max-width:760px}
.bcp-vs .h,.bcp-vs .r{display:grid;grid-template-columns:1fr 1.25fr;gap:20px;align-items:baseline}
.bcp-vs .h{font:600 12px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;padding-bottom:12px;border-bottom:1px solid var(--ink)}
.bcp-vs .h span:first-child{color:var(--ink3)}
.bcp-vs .r{padding:14px 0;border-bottom:1px solid var(--hair)}
.bcp-vs .r span:first-child{font-family:var(--serif);font-size:clamp(20px,2.4vw,26px);color:var(--ink3);text-decoration:line-through;text-decoration-thickness:2px}
.bcp-vs .r span:last-child{font-family:var(--serif);font-weight:500;font-size:clamp(22px,2.8vw,30px)}

/* 7. Benza: the photo card */
.bcp-photo{position:relative;padding:0;min-height:clamp(560px,70vw,760px);display:flex;align-items:flex-end;overflow:hidden;color:#fff}
.bcp-photo img{position:absolute;inset:0;width:100%;max-width:none;height:100%;object-fit:cover;object-position:50% 25%}
.bcp-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 25%,rgba(0,0,0,.72) 62%,rgba(0,0,0,.72) 100%)}
.bcp-photo .bcp-col{position:relative;z-index:2;width:100%;padding-bottom:72px}
.bcp-photo .bcp-kick span,.bcp-photo .bcp-body{color:var(--sand)}
.bcp-photo .bcp-body{margin-top:20px}

/* 8. community */
.bcp-band2 img{display:block;width:100%;max-width:none;height:clamp(280px,46vw,460px);object-fit:cover;object-position:50% 45%}
.bcp-manifesto{padding-top:44px;padding-bottom:24px}
.bcp-manifesto .bcp-body{margin-top:24px}
.bcp-manifesto .bcp-body p{margin:0 0 14px}

/* 9. dates + checkout (the extra top padding clears the 56 px bar when Reserve scrolls here) */
.bcp-register{padding-top:64px}
.bcp-dates{margin-top:30px;border-top:1px solid var(--ink)}
.bcp-date{display:grid;grid-template-columns:1fr auto;gap:16px;align-items:center;padding:20px 0;border-bottom:1px solid var(--hair)}
.bcp-date h3{margin:0;font-family:var(--serif);font-weight:500;font-size:clamp(24px,3vw,34px)}
.bcp-date p{margin:4px 0 0;color:var(--ink2);font-size:15px}
.bcp-date.bcp-on h3::before{content:"";display:inline-block;width:10px;height:10px;background:var(--pink);margin-right:12px;vertical-align:5px}
.bcp-date .bcp-cta{font-size:18px}
.bcp-reserve{border:1px solid var(--ink);padding:clamp(24px,4vw,48px);margin-top:40px;max-width:760px;scroll-margin-top:72px}
.bcp-reserve .bcp-kick{margin-bottom:16px}
.bcp-reserve .bcp-price{margin-top:0}
.bcp-reserve-extra{margin-top:22px}
.bcp-checkout{margin-top:26px;padding-top:24px;border-top:1px solid var(--ink)}

/* The checkout has its own paper theme (Bootcamp5Checkout theme="paper"). The rate note and alumni badge
   are shared components with their own (rounded, gradient) styles; inside the panel they get square
   corners and ink. */
.bcp-reserve-extra [class*="rounded"]{border-radius:0!important}
/* image + colour only, so the alumni badge's text-clipped label turns ink instead of a block */
.bcp-reserve-extra [style*="linear-gradient"]{background-image:none!important;background-color:var(--ink)!important}
.bcp-reserve-extra .bc4n-pill{border-radius:0!important;padding:10px 22px!important;font-size:11px!important}
.bcp-reserve-extra .bc4n-label{font:600 11px/1.2 var(--sans);letter-spacing:.12em;text-transform:uppercase}

/* 10. questions */
.bcp-faq{margin-top:30px;border-top:1px solid var(--ink);max-width:820px}
.bcp-faq details{border-bottom:1px solid var(--hair);padding:18px 0}
.bcp-faq summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;gap:16px;font-family:var(--serif);font-weight:500;font-size:clamp(20px,2.3vw,26px);line-height:1.3}
.bcp-faq summary::-webkit-details-marker{display:none}
.bcp-faq summary::after{content:"+";font:400 26px/1 var(--sans);color:var(--ink2)}
.bcp-faq details[open] summary::after{content:"\2212"}
.bcp-faq p{margin:10px 0 0;color:var(--ink2);max-width:680px}
.bcp-page-foot{border-top:1px solid var(--ink);margin-top:56px;padding:14px 0 120px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}

/* phone: the sticky reserve bar */
.bcp-sticky{position:fixed;left:0;right:0;bottom:0;z-index:40;background:var(--paper);border-top:1px solid var(--ink);display:none;transition:transform .3s ease,visibility .3s}
.bcp-sticky.is-away{transform:translateY(110%);visibility:hidden}
.bcp-sticky .bcp-col{display:flex;justify-content:space-between;align-items:center;gap:12px;height:64px;padding-bottom:env(safe-area-inset-bottom)}
.bcp-sticky .bcp-lock{color:var(--ink)}
.bcp-sticky .bcp-cta{font-size:17px;padding:6px 0 8px;text-decoration-thickness:3px;text-underline-offset:7px;white-space:nowrap}

/* the graduate stories player (ReelStoryPlayer): the reel on the left, who and why on the right;
   full screen on a phone. Text buttons, no icons; the scrim under the captions is only for legibility. */
.bcp-player{position:fixed;inset:0;z-index:60;background:#0B0907;color:var(--paper);display:flex;flex-direction:column;height:100vh;height:100dvh}
.bcp-pl-top{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:12px var(--gut);flex:none}
.bcp-pl-top .bcp-lock{color:var(--mute)}
.bcp-pl-tools{display:flex;gap:24px}
.bcp-pl-tool{font:700 15px/1 var(--sans);padding:12px 0;text-decoration:underline;text-decoration-color:rgba(237,230,216,.45);text-decoration-thickness:2px;text-underline-offset:6px}
.bcp-pl-body{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:56px;padding:0 var(--gut) 28px}
.bcp-pl-stage{position:relative;height:min(calc(100vh - 112px),820px);aspect-ratio:9/16;background:#000;overflow:hidden;flex:none;cursor:pointer}
.bcp-pl-stage img,.bcp-pl-stage video{position:absolute;inset:0;width:100%;max-width:none;height:100%;object-fit:cover;display:block}
.bcp-pl-stage video{opacity:0;transition:opacity .2s ease}
.bcp-pl-stage video.is-ready{opacity:1}
.bcp-pl-bar{position:absolute;z-index:2;top:0;left:0;right:0;height:3px;background:rgba(237,230,216,.25)}
.bcp-pl-bar i{display:block;height:100%;background:var(--paper);transform-origin:left;transform:scaleX(var(--seg,0))}
.bcp-pl-scrim{position:absolute;inset:auto 0 0 0;height:45%;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.66))}
.bcp-pl-cap{position:absolute;z-index:2;left:22px;right:22px;bottom:26px;margin:0;font-family:var(--serif);font-weight:500;font-size:clamp(24px,2.3vw,32px);line-height:1.15;letter-spacing:-.005em;text-wrap:balance;text-shadow:0 1px 16px rgba(0,0,0,.55);animation:bcpCap .3s ease-out both;pointer-events:none}
.bcp-pl-cap span{color:rgba(237,230,216,.42);transition:color .16s ease-out}
.bcp-pl-cap span.is-said{color:#fff}
@keyframes bcpCap{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.bcp-pl-hint{position:absolute;z-index:3;left:50%;top:50%;transform:translate(-50%,-50%);padding:12px 18px;background:var(--paper);color:var(--ink);font:700 15px/1 var(--sans);pointer-events:none;white-space:nowrap}
.bcp-pl-end{position:absolute;z-index:3;inset:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:8px;padding:28px 22px;background:rgba(11,9,7,.74);cursor:default}
.bcp-pl-again{font:600 15px/1 var(--sans);color:var(--mute);text-decoration:underline;text-underline-offset:5px;padding:10px 0}
.bcp-pl-side{width:min(360px,38vw);flex:none;display:flex;flex-direction:column;align-items:flex-start}
.bcp-pl-label{font:600 11px/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}
.bcp-pl-name{display:block;margin-top:12px;font-family:var(--serif);font-weight:500;font-size:34px;line-height:1.1}
.bcp-pl-role{display:block;margin-top:6px;color:var(--mute);font-size:16px}
.bcp-pl-quote{margin:22px 0 22px;font-family:var(--serif);font-style:italic;font-size:24px;line-height:1.3;color:var(--sand)}
.bcp-pl-side .bcp-cta{color:var(--paper)}
.bcp-pl-nav{display:flex;justify-content:space-between;gap:16px;width:100%;margin-top:26px;padding-top:12px;border-top:1px solid rgba(237,230,216,.25)}
.bcp-pl-nav .bcp-btn{font:600 15px/1.2 var(--sans);padding:10px 0;color:var(--paper)}
.bcp-pl-nav .bcp-btn:disabled{opacity:.3;cursor:default}
@media (max-width:760px){
  .bcp-pl-top{padding:6px 16px}
  .bcp-pl-body{flex-direction:column;align-items:stretch;justify-content:flex-start;gap:0;padding:0}
  .bcp-pl-stage{height:auto;aspect-ratio:auto;flex:1;min-height:0;width:100%}
  .bcp-pl-side{width:auto;padding:14px 16px calc(12px + env(safe-area-inset-bottom))}
  .bcp-pl-name{font-size:24px;margin-top:8px}
  .bcp-pl-role{font-size:14px}
  .bcp-pl-quote{display:none}
  .bcp-pl-side .bcp-cta{margin-top:8px;font-size:18px}
  .bcp-pl-nav{margin-top:10px;padding-top:6px}
  .bcp-pl-cap{left:16px;right:16px;bottom:18px;font-size:clamp(23px,6.6vw,29px)}
}
@media (prefers-reduced-motion:reduce){.bcp-pl-cap{animation:none}}

/* hero: phones keep the band on top; desktop sets words left, photo right, all above the fold */
.bcp-hero-pic,.bcp-note-side{display:none}
@media (min-width:901px){
  .bcp-band-m,.bcp-note-m{display:none}
  .bcp-hero.bcp-col{max-width:1240px}
  .bcp-hero{padding-top:40px;padding-bottom:72px}
  .bcp-hero-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(36px,4vw,64px);align-items:stretch}
  .bcp-hero-text{display:flex;flex-direction:column;align-items:flex-start;justify-content:center}
  .bcp-hero-text>*{max-width:100%}
  .bcp-hero .bcp-personal{font-size:clamp(24px,2.3vw,32px);margin-bottom:18px}
  .bcp-hero .bcp-kick{margin-bottom:18px}
  .bcp-hero .bcp-display{font-size:clamp(46px,4.7vw,70px);margin-bottom:18px;align-self:stretch}
  .bcp-hero .bcp-body{font-size:18px}
  .bcp-hero .bcp-facts{order:9;margin-top:28px}
  .bcp-hero .bcp-facts div{padding-right:20px}
  .bcp-hero .bcp-facts div+div{padding-left:20px}
  .bcp-hero .bcp-facts b{font-size:18px;white-space:nowrap}
  .bcp-hero .bcp-small-link{order:8}
  .bcp-pricerow{display:flex;flex-wrap:wrap;align-items:center;gap:14px 24px;margin-top:24px}
  .bcp-pricerow .bcp-price{margin-top:0;flex:none;max-width:300px}
  .bcp-note-side{display:block;margin:0;padding-left:24px;border-left:1px solid var(--ink);flex:1;min-width:200px;max-width:280px;font-size:16px;line-height:1.4}
  .bcp-hero .bcp-foot{margin-top:22px;align-self:stretch}
  .bcp-hero-pic{display:block;margin:0;min-height:520px;position:relative}
  .bcp-hero-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:78% 40%}
}
@media (max-width:900px){
  .bcp-days{grid-template-columns:1fr;gap:40px}
}
@media (max-width:620px){
  .bcp-sec{padding-block:68px}
  .bcp-pt0{padding-top:0}
  .bcp-hero{padding-top:44px}
  .bcp-manifesto{padding-top:44px;padding-bottom:16px}
  .bcp-register{padding-top:52px}
  .bcp-facts{grid-template-columns:1fr}
  .bcp-facts div,.bcp-facts div+div{padding:10px 0;border-left:0}
  .bcp-facts div+div{border-top:1px solid var(--hair)}
  .bcp-top{display:none}
  .bcp-sticky{display:block}
  .bcp-story .q{font-size:15px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
  .bcp-vs .h,.bcp-vs .r{grid-template-columns:1fr 1.2fr;gap:12px}
  .bcp-date{grid-template-columns:1fr}
  .bcp-row{grid-template-columns:1fr;gap:6px}
  .bcp-photo{display:block;min-height:0;background:#0B0907}
  .bcp-photo img{position:static;height:auto;aspect-ratio:1/1;object-position:30% 30%}
  .bcp-photo::after{display:none}
  .bcp-photo .bcp-col{padding-top:36px;padding-bottom:64px}
}
`;export{p as B};
