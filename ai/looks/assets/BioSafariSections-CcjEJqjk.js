import{j as e,r as m,a as G}from"./lapis-BAQPackc.js";import{u as c,l as L}from"./useBioSafariCopy-SaF65DQn.js";import"./GigiPageChat-DMdy22ZL.js";import"./GiraffeHide-Ct_mgj3x.js";import"./oasisHome-BWLiBKXQ.js";import"./fontPairs-Cjp8CF9i.js";function A(){return e.jsxs(e.Fragment,{children:[e.jsxs("svg",{className:"jog-cur",children:[e.jsx("path",{className:"r"}),e.jsx("path",{className:"b"}),e.jsx("path",{className:"a"})]}),e.jsx("div",{className:"jog-cl",children:e.jsxs("svg",{children:[e.jsx("path",{className:"r"}),e.jsx("path",{className:"b"}),e.jsx("path",{className:"a"})]})}),e.jsx("i",{className:"jog-tip"})]})}const R=[{name:"Bryan Johnson",topic:"How to not die",years:"2024"},{name:"Dr. Joy Kong",topic:"Stem cells and exosomes",years:"2023 · 2025 · 2026"},{name:"Dr. Ed Park",topic:"Exosomes are musical",years:"2026"},{name:"Dr. Kent Holtorf",topic:"Oral peptides and bioregulators",years:"2024"},{name:"Nanea Reeves",topic:"The future of wellness",years:"2025"},{name:"Leo Christov-Moore",topic:"The neuroscience of altered states",years:"2025"},{name:"Dr. Guy Citrin",topic:"Endotoxemia and hormones",years:"2024 · 2025"},{name:"Awais Spall",topic:"Peptides, at five Safaris",years:"2023 – 2026"}],S=[{name:"Chara Health",logo:"chara-health.png",mono:!0,tier:"Premiere 2026"},{name:"Therasage",logo:"therasage.png",mono:!0,tier:"Premiere 2024"},{name:"Four Sigmatic",logo:"four-sigmatic.png",mono:!0},{name:"Magic Mind",logo:"magic-mind.png",mono:!0},{name:"Molekule",logo:"molekule.png",mono:!0},{name:"Yerba Madre (Guayakí)",logo:"guayaki.png",mono:!0},{name:"Puori",logo:"puori.png",mono:!0},{name:"KAATSU",logo:"kaatsu.png",mono:!0},{name:"Sensate",logo:"sensate.png",mono:!0},{name:"OsteoStrong",logo:"osteostrong-la.png",mono:!0}],j={tiles:[{n:"100%",label:"open to trying a treatment on the day",sub:"67% said yes, definitely"},{n:"64%",label:"came for more energy and vitality"},{n:"51%",label:"focused on longevity"},{n:"7.3",label:"average energy out of 10, before the day"}],focus:[["Energy and vitality",64],["Mental performance",56],["Longevity",51],["Sleep",48],["Hormonal balance",44]],tried:[["Breathwork",90],["IV therapy",54],["Peptides",34],["Stem cells or exosomes",23]]},I=[{title:"The treatment rooms",where:"The Canopy, upstairs",line:"Skin and hair treatments from licensed practitioners."},{title:"The dental station",where:"The Acacia Grove",line:"A quick mouth scan, a 15-minute saliva biomarker test and an oral cancer screening."},{title:"Your biological age",where:"The Acacia Grove",line:"Test your biological age with a kit at the Safari, and see how it moves over time."},{title:"The Giraffe booth",where:"The Acacia Grove",line:"A free consultation about peptides with our licensed telehealth partners, and a place to ask about membership."},{title:"The Oasis",where:"Basecamp",line:"Drinks and food when you arrive and between the talks, with the whole herd."}],u="#221a5e",p="#c9bdfa",r="#f5f2ff",h="#eeeaff",k=`
  /* clip, not hidden: hidden makes the panel a scroll box and the photo would not stay put */
  .jog-panel.bss { height:auto; min-height:0; background:${u}; padding:13vh 22px; overflow:clip; }
  /* a real Safari photo behind the section, held still while the copy scrolls over it */
  .bss-bg { position:absolute; inset:0; z-index:0; pointer-events:none; }
  .bss-bgs { position:sticky; top:0; height:100vh; height:100svh; overflow:hidden; }
  .bss-bgs picture { display:contents; }
  .bss-bgs img { display:block; width:100%; height:100%; object-fit:cover; }
  .bss-bgs::after { content:''; position:absolute; inset:0; background:rgba(34,26,94,.6); }
  /* a short fade where the section meets the art above and below it */
  .bss-bg::before, .bss-bg::after { content:''; position:absolute; left:0; right:0; height:90px; z-index:1; }
  .bss-bg::before { top:0; background:linear-gradient(${u}, rgba(34,26,94,0)); }
  .bss-bg::after { bottom:0; background:linear-gradient(rgba(34,26,94,0), ${u}); }
  .bss-card { position:relative; z-index:3; max-width:640px; margin:0 auto;
    padding:30px 6px; text-align:center; color:${h}; text-shadow:0 1px 18px rgba(0,0,0,.65); }
  /* a soft pool of shade behind each block of copy, so it reads over the photo */
  .bss-card::before, .bss-stops::before { content:''; position:absolute; z-index:-1; pointer-events:none;
    left:-12%; right:-12%; top:-60px; bottom:-60px; }
  .bss-card::before {
    background:radial-gradient(closest-side, rgba(26,20,72,.9) 0%, rgba(26,20,72,.82) 45%, rgba(26,20,72,.45) 75%, rgba(26,20,72,0) 100%); }
  /* the stops: shade the two text columns, keep the strand down the middle clear */
  .bss-stops::before { left:-6%; right:-6%;
    background:linear-gradient(90deg, rgba(26,20,72,0) 0%, rgba(26,20,72,.85) 14%, rgba(26,20,72,.85) 45%, rgba(26,20,72,0) 48.5%,
      rgba(26,20,72,0) 51.5%, rgba(26,20,72,.85) 55%, rgba(26,20,72,.85) 86%, rgba(26,20,72,0) 100%);
    -webkit-mask-image:linear-gradient(transparent, #000 60px, #000 calc(100% - 60px), transparent);
    mask-image:linear-gradient(transparent, #000 60px, #000 calc(100% - 60px), transparent); }
  .bss-eye { text-transform:uppercase; letter-spacing:.28em; font-size:11px; font-weight:500; color:${p}; }
  .bss-h { font-family:'Libre Bodoni',Georgia,serif; color:${r}; font-weight:400;
    font-size:clamp(1.9rem,5.6vw,3rem); line-height:1.1; margin:14px 0 18px; text-wrap:balance; }
  .bss-lead { font-size:clamp(16px,2vw,18.5px); line-height:1.7; font-weight:300; opacity:.9; margin:0 auto; max-width:52ch; }
  .bss-stops { position:relative; z-index:3; max-width:760px; margin:3vh auto; text-shadow:0 1px 14px rgba(0,0,0,.7); }
  .bss-stop { position:relative; display:grid; grid-template-columns:1fr 1fr; align-items:center; padding:18px 0; }
  .bss-name { text-align:right; padding-right:30px; font-family:'Libre Bodoni',Georgia,serif; color:${r};
    font-size:clamp(1.35rem,4.6vw,2rem); line-height:1.05; }
  .bss-what { text-align:left; padding-left:30px; font-size:clamp(14.5px,1.8vw,17px); font-weight:300; line-height:1.5; color:${h}; }
  .bss-dot { position:absolute; left:50%; top:50%; width:12px; height:12px; margin:-6px 0 0 -6px; border-radius:50%;
    background:${r}; box-shadow:0 0 0 6px rgba(201,189,250,.2); }
  .jog-live .bss-name, .jog-live .bss-what { transition:opacity .7s ease, transform .7s ease; }
  .jog-live .bss-dot { transition:background .5s ease, box-shadow .6s ease; }
  .jog-live .bss-stop:not(.on) .bss-name, .jog-live .bss-stop:not(.on) .bss-what { opacity:.3; transform:translateY(.3em); }
  .jog-live .bss-stop:not(.on) .bss-dot { background:${u}; box-shadow:inset 0 0 0 2px ${p}; }
  .jog-live .bss-stop.on .bss-dot { box-shadow:0 0 0 6px rgba(201,189,250,.22), 0 0 18px rgba(245,242,255,.75); }
  .bss-link, .bss-btn { display:inline-block; margin-top:22px; font-family:'Jost',sans-serif; font-weight:500; font-size:12px;
    letter-spacing:.2em; text-transform:uppercase; padding:15px 28px; border-radius:999px; text-decoration:none; cursor:pointer; }
  .bss-link { color:${r}; border:1px solid rgba(201,189,250,.55); background:transparent; }
  .bss-btn { color:${u}; background:${p}; border:0; }
  .bss-link:hover { border-color:${r}; }
  .bss-link:focus-visible, .bss-btn:focus-visible { outline:2px solid ${r}; outline-offset:3px; }
  .bss-fine { margin:14px auto 0; max-width:40ch; font-size:13.5px; font-weight:400; color:#fff; text-shadow:0 1px 12px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.6); }
  @media (max-width:520px) {
    .bss-name { padding-right:22px; } .bss-what { padding-left:22px; }
  }
`;function N({name:s}){return e.jsx("div",{className:"bss-bg","aria-hidden":"true",children:e.jsx("div",{className:"bss-bgs",children:e.jsxs("picture",{children:[e.jsx("source",{media:"(min-aspect-ratio: 1/1)",srcSet:`/biosafari-nov-14/bg-${s}-d.jpg`}),e.jsx("img",{src:`/biosafari-nov-14/bg-${s}-m.jpg`,alt:"",loading:"lazy",decoding:"async"})]})})})}function z(){return e.jsx("div",{className:"jog-line","aria-hidden":"true",children:e.jsx(A,{})})}function D(){const s=c("zones");return e.jsxs("section",{id:"bs-zones",className:"jog-panel bss",children:[e.jsx("style",{children:k}),e.jsx(N,{name:"zones"}),e.jsx(z,{}),e.jsxs("div",{className:"bss-card",children:[e.jsx("div",{className:"bss-eye",children:s.eyebrow}),e.jsx("h2",{className:"bss-h",children:s.title}),e.jsx("p",{className:"bss-lead",children:s.line})]}),e.jsx("div",{className:"bss-stops",children:L(s.body).map(([t,...o])=>e.jsxs("div",{className:"bss-stop","data-reveal":"",children:[e.jsx("div",{className:"bss-name",children:t}),e.jsx("div",{className:"bss-dot","data-anchor":"","aria-hidden":"true"}),e.jsx("div",{className:"bss-what",children:o.join(" · ")})]},t))}),e.jsx("div",{className:"bss-card",children:e.jsx("a",{className:"bss-link",href:"https://grateful.gg/biosafari-nov-14/tour/",target:"_blank",rel:"noreferrer",children:"Take the venue tour"})})]})}const C=`
  .bsl-wrap { position:relative; z-index:3; max-width:1080px; margin:0 auto; }
  .bsl-sub { font-family:'Libre Bodoni',Georgia,serif; color:${r}; font-size:clamp(1.35rem,4vw,1.8rem);
    margin:46px 0 16px; text-align:center; text-shadow:0 1px 18px rgba(0,0,0,.7); }
  /* the photo wall: eight wide group frames from the Safari gallery, an even
     grid (two across on a phone, four wider), each one tap from the lightbox */
  .bsw { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px; }
  @media (min-width:760px) { .bsw { grid-template-columns:repeat(4, minmax(0, 1fr)); gap:10px; } }
  .bsw-t { display:block; width:100%; margin:0; padding:0; border:0; background:#1a1448; border-radius:4px; overflow:hidden;
    aspect-ratio:3 / 2; cursor:zoom-in; box-shadow:0 0 0 1px rgba(201,189,250,.28); }
  .bsw-t img { display:block; width:100%; height:100%; object-fit:cover; transition:transform .5s ease, filter .5s ease; }
  .bsw-t:hover img { transform:scale(1.035); filter:brightness(1.06); }
  .bsw-t:focus-visible { outline:2px solid ${r}; outline-offset:2px; }
  /* the lightbox */
  .bsx { position:fixed; inset:0; z-index:10001; background:rgba(14,10,40,.94); display:flex; align-items:center; justify-content:center;
    touch-action:pan-y; }
  .bsx img { max-width:min(94vw, 1400px); max-height:86vh; width:auto; height:auto; border-radius:4px; box-shadow:0 30px 80px -30px #000; }
  .bsx button { position:absolute; border:1px solid rgba(201,189,250,.45); background:rgba(26,20,72,.7); color:${r};
    width:48px; height:48px; border-radius:50%; font-size:22px; line-height:1; cursor:pointer; backdrop-filter:blur(6px); }
  .bsx .x { top:16px; right:16px; }
  .bsx .pv { left:16px; top:50%; margin-top:-24px; }
  .bsx .nx { right:16px; top:50%; margin-top:-24px; }
  .bsx .ct { position:absolute; bottom:18px; left:0; right:0; text-align:center; font-size:12px; letter-spacing:.24em; color:${p}; }
  @media (max-width:600px) { .bsx .pv, .bsx .nx { top:auto; bottom:12px; margin-top:0; } .bsx .ct { bottom:28px; } }
  /* the speakers: name, what they spoke on, and which Safaris */
  .bsl-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px; }
  @media (min-width:760px) { .bsl-grid { grid-template-columns:repeat(4, minmax(0, 1fr)); gap:10px; } }
  .bsl-sp { background:rgba(26,20,72,.82); border:1px solid rgba(201,189,250,.22); border-radius:6px; padding:12px 13px; min-width:0; }
  .bsl-sp b { display:block; font-family:'Libre Bodoni',Georgia,serif; font-weight:400; color:${r}; font-size:16.5px; line-height:1.2; }
  .bsl-sp span { display:block; margin-top:5px; font-size:13px; font-weight:300; color:${h}; opacity:.85; line-height:1.4; }
  .bsl-sp i { display:block; margin-top:8px; font-style:normal; font-size:10.5px; letter-spacing:.16em; text-transform:uppercase; color:${p}; }
  /* the partners: every brand that has come to a Safari */
  .bsl-logos { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px; }
  @media (min-width:760px) { .bsl-logos { grid-template-columns:repeat(5, minmax(0, 1fr)); gap:10px; } }
  .bsl-logo { position:relative; height:84px; display:flex; align-items:center; justify-content:center; padding:14px 16px;
    background:rgba(26,20,72,.82); border:1px solid rgba(201,189,250,.2); border-radius:6px; min-width:0; }
  .bsl-logo img { max-width:100%; max-height:46px; object-fit:contain; }
  /* transparent marks go ivory so they read as one wall; boxed ones keep their own colours */
  .bsl-logo.mono img { filter:brightness(0) invert(.94) sepia(.15); opacity:.92; }
  .bsl-logo.boxed img { border-radius:6px; max-height:52px; }
  .bsl-logo .nm { font-family:'Libre Bodoni',Georgia,serif; color:${r}; font-size:15px; text-align:center; line-height:1.2; }
  .bsl-logo em { position:absolute; top:6px; left:8px; font-style:normal; font-size:9px; letter-spacing:.16em; text-transform:uppercase; color:${p}; }
  /* this time: the lineup as it is confirmed */
  .bsl-now { display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap:10px; }
  .bsl-slot { border:1px dashed rgba(201,189,250,.45); border-radius:6px; padding:16px; text-align:center; background:rgba(26,20,72,.7); }
  .bsl-slot b { display:block; font-family:'Libre Bodoni',Georgia,serif; font-weight:400; color:${r}; font-size:18px; }
  .bsl-slot span { display:block; margin-top:6px; font-size:13.5px; font-weight:300; color:${h}; opacity:.85; }
`,g=["13","22","12","25","23","20","04","01"],B=s=>`/biosafari-nov-14/gallery/${s}.jpg`;function O(){const[s,t]=m.useState(null),o=i=>t(a=>(a+i+g.length)%g.length);m.useEffect(()=>{if(s===null)return;const i=l=>{l.key==="Escape"?t(null):l.key==="ArrowRight"?o(1):l.key==="ArrowLeft"&&o(-1)},a=document.body.style.overflow;return document.body.style.overflow="hidden",window.addEventListener("keydown",i),()=>{window.removeEventListener("keydown",i),document.body.style.overflow=a}},[s]);const n=m.useRef(null);return e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"bsw","aria-label":"Photos from past Safaris",children:g.map((i,a)=>e.jsx("button",{type:"button",className:"bsw-t",onClick:()=>t(a),"aria-label":`Open photo ${a+1} of ${g.length}`,children:e.jsx("img",{src:B(i),alt:"",loading:"lazy",decoding:"async",width:1e3,height:667})},i))}),s!==null&&G.createPortal(e.jsxs("div",{className:"bsx",role:"dialog","aria-label":"Safari photo",onClick:()=>t(null),onTouchStart:i=>{n.current=i.touches[0].clientX},onTouchEnd:i=>{if(n.current===null)return;const a=i.changedTouches[0].clientX-n.current;n.current=null,Math.abs(a)>40&&o(a<0?1:-1)},children:[e.jsx("img",{src:B(g[s]),alt:"",onClick:i=>{i.stopPropagation(),o(1)}}),e.jsx("button",{type:"button",className:"x","aria-label":"Close",onClick:i=>{i.stopPropagation(),t(null)},children:"×"}),e.jsx("button",{type:"button",className:"pv","aria-label":"Previous photo",onClick:i=>{i.stopPropagation(),o(-1)},children:"‹"}),e.jsx("button",{type:"button",className:"nx","aria-label":"Next photo",onClick:i=>{i.stopPropagation(),o(1)},children:"›"}),e.jsxs("div",{className:"ct",children:[s+1," / ",g.length]})]}),document.body)]})}function H(){const s=c("past");return e.jsxs("section",{id:"bs-past",className:"jog-panel bss",children:[e.jsx("style",{children:k}),e.jsx("style",{children:C}),e.jsx(N,{name:"past"}),e.jsx(z,{}),e.jsxs("div",{className:"bss-card",children:[e.jsx("div",{className:"bss-eye",children:s.eyebrow}),e.jsx("h2",{className:"bss-h",children:s.title})]}),e.jsxs("div",{className:"bsl-wrap",children:[e.jsx(O,{}),e.jsx("h3",{className:"bsl-sub",children:"Past speakers"}),e.jsx("div",{className:"bsl-grid",children:R.map(t=>e.jsxs("div",{className:"bsl-sp",children:[e.jsx("b",{children:t.name}),e.jsx("span",{children:t.topic}),e.jsx("i",{children:t.years})]},t.name))}),S.length>0&&e.jsxs(e.Fragment,{children:[e.jsx("h3",{className:"bsl-sub",children:"Past partners"}),e.jsx("div",{className:"bsl-logos",children:S.map(t=>e.jsxs("div",{className:`bsl-logo${t.logo?t.mono?" mono":" boxed":""}`,title:t.name,children:[t.tier&&e.jsx("em",{children:t.tier}),t.logo?e.jsx("img",{src:`/biosafari-nov-14/logos/${t.logo}`,alt:t.name,loading:"lazy",decoding:"async"}):e.jsx("span",{className:"nm",children:t.name})]},t.name))})]}),e.jsx("div",{style:{textAlign:"center",marginTop:28},children:e.jsx("a",{className:"bss-btn",href:"#rsvp-form",onClick:W,children:V()})})]})]})}const J=`
  .bsp-block { position:relative; z-index:3; max-width:1080px; margin:0 auto 52px; }
  .bsp-kind { font-family:'Jost',sans-serif; font-weight:500; font-size:11px; letter-spacing:.28em; text-transform:uppercase; color:${p};
    text-align:center; margin:0 0 16px; text-shadow:0 1px 12px rgba(0,0,0,.8); }
  .bsp-cards { display:grid; grid-template-columns:1fr; gap:14px; }
  @media (min-width:860px) { .bsp-cards { grid-template-columns:repeat(3, minmax(0, 1fr)); gap:18px; } }
  .bsp-card { display:flex; flex-direction:column; min-width:0; text-align:left; background:rgba(26,20,72,.9);
    border:1px solid rgba(201,189,250,.28); border-radius:16px; padding:24px 22px 20px; box-shadow:0 26px 50px -32px rgba(0,0,0,.9); }
  .bsp-tag { font-family:'Jost',sans-serif; font-weight:500; font-size:10.5px; letter-spacing:.2em; text-transform:uppercase; color:#ffc93c; }
  .bsp-t { margin:12px 0 0; font-family:'Libre Bodoni',Georgia,serif; font-weight:400; color:${r}; font-size:clamp(24px,6.6vw,29px); line-height:1.12; }
  @media (min-width:860px) { .bsp-t { font-size:clamp(23px,2.3vw,28px); } }
  .bsp-l { flex:1; margin:10px 0 0; font-size:15px; font-weight:300; color:${h}; opacity:.9; line-height:1.5; }
  .bsp-sp { display:flex; align-items:center; gap:12px; margin-top:20px; padding-top:16px; border-top:1px solid rgba(201,189,250,.2); }
  .bsp-ph { flex:none; width:52px; height:52px; border-radius:50%; overflow:hidden; display:flex; align-items:center; justify-content:center;
    border:1px dashed rgba(201,189,250,.55); background:rgba(201,189,250,.08); color:${p}; }
  .bsp-ph.on { border:1px solid rgba(201,189,250,.6); }
  .bsp-ph img { width:100%; height:100%; object-fit:cover; }
  .bsp-who { min-width:0; }
  .bsp-who small { display:block; font-size:10px; letter-spacing:.2em; text-transform:uppercase; color:${p}; }
  .bsp-who b { display:block; margin-top:3px; font-family:'Libre Bodoni',Georgia,serif; font-weight:400; font-size:17px; color:${r}; line-height:1.2; }
  .bsp-who b.soon { font-family:'Jost',sans-serif; font-style:italic; font-weight:300; font-size:14px; opacity:.85; }
  .bsp-item { background:rgba(26,20,72,.86); border:1px solid rgba(201,189,250,.24); border-radius:8px; padding:15px 16px; text-align:left; }
  .bsp-item i { display:block; font-style:normal; font-size:10.5px; letter-spacing:.18em; text-transform:uppercase; color:#ffc93c; }
  .bsp-item b { display:block; margin-top:6px; font-family:'Libre Bodoni',Georgia,serif; font-weight:400; color:${r}; font-size:19px; line-height:1.2; }
  .bsp-item span { display:block; margin-top:5px; font-size:14px; font-weight:300; color:${h}; opacity:.88; line-height:1.45; }
  .bsp-around { position:relative; z-index:3; max-width:1080px; margin:0 auto; }
  .bsp-around h3 { margin:0 0 16px; text-align:center; font-family:'Libre Bodoni',Georgia,serif; font-weight:400; font-size:clamp(24px,3.4vw,34px); color:#f5f2ff; }
  .bsp-grid { display:grid; gap:10px; grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr)); }
`,F=()=>e.jsxs("svg",{width:"24",height:"24",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.4","aria-hidden":"true",children:[e.jsx("circle",{cx:"12",cy:"8.5",r:"3.6"}),e.jsx("path",{d:"M4.8 20c.9-3.7 3.7-5.6 7.2-5.6s6.3 1.9 7.2 5.6"})]});function T({section:s,kind:t,who:o}){const n=c(s),i=L(n.body);return e.jsxs("div",{className:"bsp-block",children:[e.jsx("div",{className:"bsp-kind",children:n.eyebrow}),e.jsx("div",{className:"bsp-cards",children:i.map(([a,l,w,x,b],y)=>e.jsxs("article",{className:"bsp-card",children:[e.jsxs("div",{className:"bsp-tag",children:[t,a?` · ${a}`:""]}),e.jsx("h3",{className:"bsp-t",children:l||a}),w&&e.jsx("p",{className:"bsp-l",children:w}),e.jsxs("div",{className:"bsp-sp",children:[e.jsx("div",{className:`bsp-ph${b?" on":""}`,children:b?e.jsx("img",{src:b,alt:x||"",loading:"lazy",decoding:"async"}):e.jsx(F,{})}),e.jsxs("div",{className:"bsp-who",children:[e.jsx("small",{children:o}),x?e.jsx("b",{children:x}):e.jsx("b",{className:"soon",children:n.note})]})]})]},`${y}-${l}`))})]})}const M=`
  .bsg { position:absolute; z-index:6; left:7%; right:8%; top:14.5%; color:#f5f2ff; pointer-events:none; text-shadow:0 2px 18px rgba(20,12,60,.55); }
  .bsg i { display:block; font-style:normal; font-family:'Jost',sans-serif; font-weight:500; font-size:clamp(11px,3.1vw,14px); letter-spacing:.3em; text-transform:uppercase; color:#c9bdfa; }
  .bsg h2 { margin:14px 0 0; font-family:'Libre Bodoni',Georgia,serif; font-weight:400; font-size:clamp(38px,11vw,60px); line-height:1.06; color:#f5f2ff; }
  .bsg p { margin:22px 0 0; max-width:34em; font-family:'Jost',sans-serif; font-weight:300; font-size:clamp(16px,4.4vw,20px); line-height:1.6; color:#eeeaff; }
  @media (min-aspect-ratio: 1/1) { .bsg { left:53%; right:6%; top:31%; } .bsg h2 { font-size:clamp(40px,4.4vw,72px); } .bsg p { font-size:clamp(15px,1.45vw,22px); } }
`;function ie(){const s=c("frontier");return e.jsxs("div",{className:"bsg",children:[e.jsx("style",{children:M}),e.jsx("i",{children:s.eyebrow}),e.jsx("h2",{children:s.title}),e.jsx("p",{children:s.body})]})}function K(){const s=c("program");return e.jsxs("section",{id:"bs-lineup",className:"jog-panel bss",children:[e.jsx("style",{children:k}),e.jsx("style",{children:C}),e.jsx("style",{children:J}),e.jsx(N,{name:"lineup"}),e.jsx(z,{}),e.jsxs("div",{className:"bss-card",children:[e.jsx("div",{className:"bss-eye",children:s.eyebrow}),e.jsx("h2",{className:"bss-h",children:s.title}),e.jsx("p",{className:"bss-lead",children:s.line})]}),e.jsx(T,{section:"keynotes",kind:"Keynote",who:"Speaker"}),e.jsx(T,{section:"panels",kind:"Panel",who:"Panelists"}),e.jsxs("div",{className:"bsp-around",children:[e.jsx("h3",{children:s.serif}),e.jsx("div",{className:"bsp-grid",children:I.map(t=>e.jsxs("div",{className:"bsp-item",children:[e.jsx("i",{children:t.where}),e.jsx("b",{children:t.title}),e.jsx("span",{children:t.line})]},t.title))})]}),e.jsx("div",{style:{textAlign:"center",position:"relative",zIndex:3},children:e.jsx("a",{className:"bss-link",href:"/biosafari-nov-14/sponsor",children:"Speak or show at the Safari"})})]})}function oe(){return e.jsxs(e.Fragment,{children:[e.jsx(D,{}),e.jsx(K,{})]})}function ae(){const s=c("getting_there");return e.jsxs("section",{id:"bs-getting-there",className:"bsg-wrap",children:[e.jsx("style",{children:`
        .bsg-wrap { padding:8px 22px 70px; text-align:center; color:#2a1f6b; }
        .bsg-in { max-width:520px; margin:0 auto; padding:30px 24px; border:1px solid #d4caff; border-radius:20px; background:#f7f4ff; }
        .bsg-eye { text-transform:uppercase; letter-spacing:.28em; font-size:11px; font-weight:500; color:#5b3fd1; }
        .bsg-addr { font-family:'Libre Bodoni',Georgia,serif; font-size:clamp(1.3rem,4vw,1.6rem); margin-top:10px; line-height:1.25; }
        .bsg-drive { margin-top:10px; font-size:14px; opacity:.8; }
        .bsg-link { display:inline-block; margin-top:18px; font-family:'Jost',sans-serif; font-weight:600; font-size:12px; letter-spacing:.18em;
          text-transform:uppercase; color:#5b3fd1; border:1px solid #5b3fd1; border-radius:999px; padding:12px 24px; text-decoration:none; }
      `}),e.jsxs("div",{className:"bsg-in",children:[e.jsx("div",{className:"bsg-eye",children:s.eyebrow}),e.jsxs("div",{className:"bsg-addr",children:[s.title,e.jsx("br",{}),s.where]}),e.jsx("div",{className:"bsg-drive",children:s.line}),e.jsx("a",{className:"bsg-link",href:`https://maps.google.com/?q=${encodeURIComponent(s.where)}`,target:"_blank",rel:"noreferrer",children:"Open in Maps"})]})]})}function V(){return"RSVP"}function W(s){const t=document.querySelector("#rsvp-form");t&&(s.preventDefault(),t.scrollIntoView({behavior:"smooth",block:"start"}))}const d=[["bs-past","Who comes"],["bs-room","The room, in numbers"],["bs-gathering","The frontier of longevity"],["bs-zones","The space"],["bs-lineup","The program"],["bs-reserve","RSVP"]];function Y(s){return t=>{const o=document.getElementById(s);o&&(t.preventDefault(),o.scrollIntoView({behavior:"smooth",block:"start"}))}}function re(){const[s,t]=m.useState(!1),[o,n]=m.useState(null);return m.useEffect(()=>{let i=0;const a=()=>{i=0;const x=document.getElementById("bs-hero"),b=document.getElementById("rsvp"),y=document.querySelector(".sop"),E=x?x.getBoundingClientRect().bottom<window.innerHeight*.35:!1,v=b?b.getBoundingClientRect():null,P=v?v.top<window.innerHeight*.9&&v.bottom>0:!1;t(!y&&E&&!P);let f=0;for(;f<d.length;f+=1){const $=document.getElementById(d[f][0]);if($&&$.getBoundingClientRect().top>window.innerHeight*.5)break}n(f<d.length?f:null)},l=()=>{i||(i=requestAnimationFrame(a))};a(),window.addEventListener("scroll",l,{passive:!0}),window.addEventListener("resize",l);const w=setInterval(a,1e3);return()=>{window.removeEventListener("scroll",l),window.removeEventListener("resize",l),clearInterval(w),i&&cancelAnimationFrame(i)}},[]),e.jsxs("div",{className:`bst${s?" on":""}`,"aria-hidden":!s,children:[e.jsx("style",{children:q}),o!=null&&e.jsxs("a",{className:"bst-next",href:`#${d[o][0]}`,onClick:Y(d[o][0]),tabIndex:s?0:-1,children:[e.jsx("span",{className:"bst-dots","aria-hidden":"true",children:d.map(([i],a)=>e.jsx("i",{className:a<o?"done":a===o?"now":""},i))}),"Up next · ",d[o][1]," ",e.jsx("b",{"aria-hidden":"true",children:"↓"})]})]})}const q=`
  .bst { position:fixed; z-index:50; left:12px; right:12px; bottom:calc(env(safe-area-inset-bottom, 0px) + 5.5vh + 88px);
    transform:translateY(140%); opacity:0; transition:transform .45s cubic-bezier(.2,.7,.3,1), opacity .3s; pointer-events:none; }
  .bst.on { transform:none; opacity:1; pointer-events:auto; }
  /* what comes next, just above the bar: a dot per chapter and the next one's name */
  .bst-next { display:flex; align-items:center; gap:10px; width:max-content; max-width:100%; margin:0 auto 8px;
    background:rgba(26,20,72,.86); color:#f5f2ff; border:1px solid rgba(201,189,250,.4); border-radius:999px; padding:7px 14px 7px 12px;
    font-family:'Jost',sans-serif; font-size:12.5px; font-weight:500; letter-spacing:.02em; text-decoration:none; backdrop-filter:blur(8px); }
  .bst-next b { font-weight:600; color:#ffc93c; }
  .bst-dots { display:flex; gap:4px; }
  .bst-dots i { width:6px; height:6px; border-radius:50%; background:rgba(201,189,250,.35); }
  .bst-dots i.done { background:#c9bdfa; }
  .bst-dots i.now { background:#ffc93c; box-shadow:0 0 6px rgba(255,201,60,.8); }
  @media (prefers-reduced-motion: reduce) { .bst { transition:none; } }
`,U=`
  .jog-panel.bsr { height:auto; min-height:0; overflow:clip; padding:13vh 22px;
    background:linear-gradient(160deg, #6a4fe0 0%, #4a33bd 55%, #3a2aa0 100%); color:#fff; }
  .bsr-card { position:relative; z-index:3; max-width:980px; margin:0 auto; text-align:center; }
  .bsr-eye { text-transform:uppercase; letter-spacing:.28em; font-size:11px; font-weight:500; color:#ffd36b; }
  .bsr-h { font-family:'Libre Bodoni',Georgia,serif; font-weight:400; color:#fff; font-size:clamp(2rem,6vw,3.2rem); line-height:1.08; margin:14px 0 6px; }
  .bsr-src { font-size:13.5px; font-weight:300; color:#e6e0ff; }
  .bsr-tiles { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:10px; margin:34px auto 0; max-width:980px; position:relative; z-index:3; }
  @media (min-width:860px) { .bsr-tiles { grid-template-columns:repeat(4, minmax(0,1fr)); gap:14px; } }
  .bsr-tile { background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.22); border-radius:16px; padding:20px 16px; text-align:left; min-width:0; }
  .bsr-n { font-family:'Libre Bodoni',Georgia,serif; color:#ffc93c; font-size:clamp(2.4rem,9vw,3.4rem); line-height:1; font-variant-numeric:tabular-nums; }
  .bsr-l { margin-top:10px; font-size:14.5px; line-height:1.35; color:#fff; }
  .bsr-s { margin-top:6px; font-size:12.5px; color:#d9d1ff; }
  .bsr-bars { display:grid; grid-template-columns:1fr; gap:28px; margin:40px auto 0; max-width:980px; position:relative; z-index:3; text-align:left; }
  @media (min-width:860px) { .bsr-bars { grid-template-columns:1fr 1fr; gap:48px; } }
  .bsr-bh { font-family:'Libre Bodoni',Georgia,serif; font-size:21px; color:#fff; margin:0 0 14px; }
  .bsr-row { display:grid; grid-template-columns:minmax(0,1fr) 3.2em; align-items:center; gap:4px 10px; margin-bottom:12px; }
  .bsr-row span { font-size:14px; color:#f1edff; }
  .bsr-row b { font-weight:600; font-size:14px; color:#ffc93c; text-align:right; font-variant-numeric:tabular-nums; }
  .bsr-row i { grid-column:1 / -1; height:8px; border-radius:99px; background:rgba(255,255,255,.16); overflow:hidden; }
  .bsr-row i::after { content:''; display:block; height:100%; width:var(--w); border-radius:99px; background:linear-gradient(90deg,#ffc93c,#ffe08a); }
`;function _(){const s=c("room");return e.jsxs("section",{id:"bs-room",className:"jog-panel bsr",children:[e.jsx("style",{children:U}),e.jsxs("div",{className:"bsr-card",children:[e.jsx("div",{className:"bsr-eye",children:s.eyebrow}),e.jsx("h2",{className:"bsr-h",children:s.title}),e.jsx("div",{className:"bsr-src",children:s.line})]}),e.jsx("div",{className:"bsr-tiles",children:j.tiles.map(t=>e.jsxs("div",{className:"bsr-tile",children:[e.jsx("div",{className:"bsr-n",children:t.n}),e.jsx("div",{className:"bsr-l",children:t.label}),t.sub&&e.jsx("div",{className:"bsr-s",children:t.sub})]},t.label))}),e.jsx("div",{className:"bsr-bars",children:[["What they came to work on",j.focus],["What they had already tried",j.tried]].map(([t,o])=>e.jsxs("div",{children:[e.jsx("h3",{className:"bsr-bh",children:t}),o.map(([n,i])=>e.jsxs("div",{className:"bsr-row",children:[e.jsx("span",{children:n}),e.jsxs("b",{children:[i,"%"]}),e.jsx("i",{style:{"--w":`${i}%`}})]},n))]},t))})]})}function ne(){return e.jsxs(e.Fragment,{children:[e.jsx(H,{}),e.jsx(_,{})]})}export{oe as BioSafariBeforeTicket,ie as BioSafariGatheringText,ae as BioSafariGettingThere,K as BioSafariNow,H as BioSafariPast,ne as BioSafariProof,_ as BioSafariRoom,re as BioSafariTicketBar,D as BioSafariZones};
