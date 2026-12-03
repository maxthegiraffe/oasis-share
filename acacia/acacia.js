// Acacia v2, shared by /acacia (founders) and /acacia/back (backers). Clips play only while on screen; the testimonial clips
// play their sound on a tap; forms reach the Oasis through SitePageGate ({ type: 'oasis:apply' }, base44/shared/siteApply.ts).
(function () {
  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var BASE = local ? "/" : "https://grateful.gg/acacia/";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var post = function (m) { try { if (window.parent !== window) window.parent.postMessage(m, "*"); } catch (e) {} };
  var full = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };

  // ---------- Clips ----------
  all("video[data-src]").forEach(function (v) {
    v.muted = true; v.playsInline = true; v.loop = !v.hasAttribute("data-once");
    if (v.dataset.poster) v.poster = BASE + v.dataset.poster;
  });
  function load(v) { if (!v.src) { v.src = BASE + v.dataset.src; } }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { load(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!v.paused) v.pause();
    });
  }, { threshold: 0.2 });
  all("video[data-src]").forEach(function (v) { if (v.offsetParent !== null || v.closest(".hero")) io.observe(v); });
  // the hero plays at once, in order of what is shown
  all(".hero video[data-src]").forEach(function (v) { if (getComputedStyle(v).display !== "none") { load(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); } });

  // header turns solid once the hero is behind us
  var top = $("top"), hero = document.querySelector(".hero");
  function onScroll() { if (top && hero) top.classList.toggle("solid", hero.getBoundingClientRect().bottom < 70); }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // ---------- Voices: tap for sound, one at a time ----------
  all(".voice .vid").forEach(function (box) {
    box.addEventListener("click", function () {
      var v = box.querySelector("video"), on = v.muted;
      all(".voice video").forEach(function (o) { o.muted = true; var b = o.parentNode.querySelector(".snd"); if (b) b.textContent = "♪"; });
      load(v); v.muted = !on; if (on) { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      var b = box.querySelector(".snd"); if (b) b.textContent = on ? "■" : "♪";
      post({ type: "oasis:track", what: "sound", detail: "voice" });
    });
  });

  // ---------- Founders: what you would pay (8% of revenue, $250,000 cap or 7 years) ----------
  if ($("fcalc")) {
    var RATE = 0.08, CAP = 250000, LIMIT = 7;
    var money = function (n) { return n >= 1e6 ? "$" + (n / 1e6).toFixed(2).replace(/\.?0+$/, "") + "M" : n >= 10000 ? "$" + Math.round(n / 1000) + "K" : full(n); };
    var fc = function () {
      var r = +$("rev").value, g = +$("g").value / 100, cum = 0, done = null;
      $("revOut").textContent = money(r); $("gOut").textContent = $("g").value + "%";
      for (var t = 1; t <= LIMIT; t++) { cum += Math.min(RATE * r * Math.pow(1 + g, t - 1), CAP - cum); if (done === null && cum >= CAP - 0.5) { done = t; break; } }
      var m = RATE * r / 12;
      $("perMonth").textContent = money(m);
      $("say").textContent = "At " + money(r) + " a year, you'd pay about " + money(m) + " a month, and you keep everything else.";
      $("fYear").textContent = money(RATE * r); $("f5").textContent = money(cum); $("fDone").textContent = "Year " + (done || 7);
    };
    ["rev", "g"].forEach(function (id) { $(id).addEventListener("input", fc); }); fc();
  }

  // ---------- Backers: what one $55,000 unit returns (money back first, then 80%) ----------
  if ($("bcalc")) {
    var IN = 55000, SHARE = 0.8, BR = 0.08, BCAP = 250000, BL = 7, TOPV = IN + SHARE * (BCAP - IN);
    var st = { rev: 200000, g: 0, name: "AI Bootcamp" }, rev = $("rev"), miss = $("miss");
    var split = function (t, c) { return t <= c ? t : c + SHARE * (t - c); };
    var model = function (r1, g) {
      var cum = 0, paid = [], back = null, cap = null;
      for (var t = 1; t <= BL; t++) { cum += Math.max(0, Math.min(BR * r1 * Math.pow(1 + g, t - 1), BCAP - cum)); paid.push(cum);
        if (back === null && cum >= IN - 0.5) back = t; if (cap === null && cum >= BCAP - 0.5) cap = t; }
      return { back: back, cap: cap, total: cum, paid: function (y) { return paid[y - 1]; }, got: function (y) { return split(paid[y - 1], IN); } };
    };
    var bars = function (m) {
      var svg = $("bars"), W = Math.max(300, Math.round(svg.parentNode.clientWidth || 640)), H = 210, L = 4, R = 4, T = 24, B = 26;
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      var bw = (W - L - R) / BL, y = function (v) { return T + (1 - v / TOPV) * (H - T - B); };
      var s = '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(IN) + '" y2="' + y(IN) + '" stroke="#2E6A38" stroke-dasharray="4 4"/>';
      s += '<text x="' + L + '" y="' + (y(IN) - 6) + '" font-family="Instrument Sans, sans-serif" font-size="12" font-weight="600" fill="#2E6A38">$55K back</text>';
      for (var i = 1; i <= BL; i++) {
        var v = m.got(i), x = L + (i - 1) * bw + bw * 0.18, w = bw * 0.64, yy = y(v);
        s += '<rect x="' + x.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (H - B - yy).toFixed(1) + '" rx="3" fill="' + (v >= IN - 0.5 ? "#F2C230" : "#E5E7E9") + '"/>';
        s += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-family="Instrument Sans, sans-serif" font-size="12" fill="#565D64">Yr ' + i + '</text>';
      }
      svg.innerHTML = s;
    };
    var bc = function () {
      rev.value = st.rev; $("revOut").textContent = full(st.rev);
      all("#examples button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.rev === st.rev)); });
      all("#growth button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.g === st.g)); });
      var m = model(st.rev, st.g / 100), y1 = BR * st.rev, got = split(m.total, IN);
      var who = st.name || "a company selling " + full(st.rev) + " a year";
      $("storyHead").textContent = "If Acacia had put $50,000 into " + who + ":";
      $("steps").innerHTML = [
        "It pays 8% of its sales: <b>" + full(y1) + "</b> in year one" + (st.g ? ", rising as it grows." : ", every year."),
        m.back ? "Backers receive all of it until they have their $55,000 back, in <b>year " + m.back + "</b>." : "Backers receive all of it, but don't get their $55,000 back within the seven years.",
        "After that, backers receive 80% and Grateful Labs 20% for running Acacia.",
        m.cap ? "It reaches the $250,000 cap in <b>year " + m.cap + "</b> and payments stop." : "Payments end after <b>year 7</b>, with " + full(m.total) + " paid in all.",
        "Backers receive <b>" + full(got) + "</b> per unit, " + (got / IN).toFixed(1) + " times what they put in."
      ].map(function (t) { return "<li><span>" + t + "</span></li>"; }).join("");
      bars(m);
      var k = +miss.value, pay = 10 - k, pool = IN * 10, back = null;
      $("missOut").textContent = k + " of 10";
      for (var t = 1; t <= BL; t++) { if (pay * m.paid(t) >= pool - 0.5) { back = t; break; } }
      var a = split(pay * m.total, pool);
      $("poolLine").innerHTML = "If " + k + " of the 10 never pay and the other " + pay + " do as well as " + (st.name || "that") + ", backers " +
        (back ? "get their $550,000 back in <b>year " + back + "</b>" : "don't get all of their $550,000 back") + " and receive <b>" + full(a) + "</b> in all, " + (a / pool).toFixed(1) + " times what they put in.";
    };
    all("#examples button").forEach(function (b) { b.addEventListener("click", function () { st.rev = +b.dataset.rev; st.name = b.dataset.name; bc(); }); });
    all("#growth button").forEach(function (b) { b.addEventListener("click", function () { st.g = +b.dataset.g; bc(); }); });
    rev.addEventListener("input", function () { st.rev = +rev.value; var mt = document.querySelector('#examples button[data-rev="' + st.rev + '"]'); st.name = mt ? mt.dataset.name : ""; bc(); });
    miss.addEventListener("input", bc); addEventListener("resize", bc); bc();
  }

  // ---------- Sheets and forms ----------
  var units = 1, last = null, pending = null;
  function renderUnits() {
    if (!$("count")) return;
    $("count").textContent = units; $("total").textContent = full(units * 55000);
    $("totalW").textContent = units + (units === 1 ? " unit, 1 company" : " units, " + units + " companies");
    $("fundSend").textContent = "Reserve " + units + (units === 1 ? " unit" : " units");
    $("less").disabled = units <= 1; $("more").disabled = units >= 20;
  }
  if ($("less")) { $("less").addEventListener("click", function () { if (units > 1) { units--; renderUnits(); } }); $("more").addEventListener("click", function () { if (units < 20) { units++; renderUnits(); } }); renderUnits(); }
  function open(id) {
    last = document.activeElement; var sh = $(id); if (!sh) return;
    sh.hidden = false; sh.querySelector(".view").hidden = false; sh.querySelector(".done").hidden = true;
    document.body.style.overflow = "hidden";
    setTimeout(function () { var f = sh.querySelector("input"); if (f) f.focus(); }, 30);
    post({ type: "oasis:track", what: "apply", detail: id === "fund" ? "backer" : "founder" });
  }
  function closeAll() { all(".sheet").forEach(function (s) { s.hidden = true; }); document.body.style.overflow = ""; if (last && last.focus) last.focus(); }
  all("[data-open]").forEach(function (b) { b.addEventListener("click", function () { open(b.dataset.open); }); });
  all("[data-close]").forEach(function (b) { b.addEventListener("click", closeAll); });
  all(".sheet").forEach(function (s) { s.addEventListener("click", function (e) { if (e.target === s) closeAll(); }); });
  addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
  function say(sheet, t, err) { var m = sheet.querySelector(".msg"); m.textContent = t; m.className = "msg" + (err ? " err" : ""); }
  addEventListener("message", function (e) {
    var d = e.data; if (!d || d.type !== "oasis:apply:done" || !pending) return;
    var p = pending; pending = null; clearTimeout(p.timer); p.btn.disabled = false;
    if (d.ok) {
      p.sheet.querySelector(".view").hidden = true; p.sheet.querySelector(".done").hidden = false;
      var dl = p.sheet.querySelector(".done-line");
      if (p.id === "fund" && dl) dl.textContent = "Thank you. You've reserved " + units + (units === 1 ? " unit" : " units") + " (" + full(units * 55000) + "). Max will be in touch with the documents.";
      post({ type: "oasis:track", what: "apply-sent", detail: p.id === "fund" ? "backer" : "founder" });
    } else say(p.sheet, d.error || "That didn't send. Try again in a minute.", true);
  });
  function send(id, program, fields, btn) {
    if (pending) return; var sheet = $(id);
    if (!fields.full_name) return say(sheet, "Add your name.", true);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return say(sheet, "Add an email we can reach you at.", true);
    if (program === "acacia" && !fields.building) return say(sheet, "Tell us what you're building.", true);
    btn.disabled = true; say(sheet, "Sending…");
    pending = { id: id, sheet: sheet, btn: btn, timer: setTimeout(function () { pending = null; btn.disabled = false; say(sheet, "That didn't send. Try again in a minute.", true); }, 9000) };
    post({ type: "oasis:apply", program: program, fields: fields });
  }
  var v = function (id) { return $(id) ? $(id).value.trim() : ""; };
  if ($("fundSend")) $("fundSend").addEventListener("click", function () { send("fund", "acacia_backers", { full_name: v("b_name"), email: v("b_email"), phone: v("b_phone"), note: v("b_note"), units: units }, this); });
  if ($("joinSend")) $("joinSend").addEventListener("click", function () { send("join", "acacia", { full_name: v("a_name"), email: v("a_email"), phone: v("a_phone"), company_name: v("a_company"), building: v("a_what"), revenue: v("a_rev"), link: v("a_link"), why: v("a_why") }, this); });
})();
