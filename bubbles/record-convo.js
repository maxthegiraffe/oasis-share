/*! Record convo for Bubbles rooms (Max, 2026-12-03: "anytime someone uses a bubble room - there should be an option to
 * record & send notes & action items ... remove the 'record with gigi' button and replace with record convo and when
 * someone clicks record it should ask them if they want the notes & action items if they click yes it should say it will
 * be saved in their bubble history & sent via email to the one on the account ... if its a public bubble room we should
 * say they need to sign in to get the recording").
 *
 * Bubbles' own source is not in any repository, so this is a script of its own beside the published build: the source is
 * _tools/bubbles-record-convo/record-convo.js, and install.py copies it to bubbles/record-convo.js and puts its tag in
 * bubbles/index.html (a workflow runs install.py again whenever Bubbles is published, so the tag comes back).
 * It hides the dock's old record button, puts "Record convo" in its place, and talks to the Oasis's callNotes function
 * (convo_record, convo_want, convo_stop, convo_state: base44/shared/bubbleHistory.ts in the oasis repo) with the same
 * sign-in Bubbles itself uses. It never changes what Bubbles sends or receives: it only reads the room it was let into.
 * Pure parts are tested with node: _tools/bubbles-record-convo/test_record_convo.mjs
 */
(function () {
  'use strict';
  var APP = 'https://app.grateful.gg';
  var HISTORY = APP + '/bubble-history';
  var CODE = /^[a-z0-9]{6,16}$/;
  var TAKER = 'Gigi · recording';

  // ---- pure parts ----
  function claims(t) {
    try {
      var p = String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      var c = JSON.parse(atob(p + '='.repeat((4 - (p.length % 4)) % 4)));
      return c && typeof c === 'object' ? c : null;
    } catch (e) { return null; }
  }
  // a sign-in that still has `slack` ms to live, or null
  function alive(t, now, slack) {
    var c = t ? claims(t) : null;
    return c && typeof c.exp === 'number' && c.exp * 1000 - now > slack ? c : null;
  }
  /** The sign-in to send, picked the way Bubbles picks its own: its own session unless the Oasis is signed in as someone
   *  else; else the Oasis's (unless set aside); else the one last seen on Bubbles' own calls. '' when there is none. */
  function pickToken(s, now) {
    var own = null, oasis = null;
    try {
      var sess = s.own ? JSON.parse(s.own) : null;
      var oc = sess && sess.access_token ? alive(sess.access_token, now, 30000) : null;
      if (oc) own = { token: sess.access_token, sub: (sess.user && sess.user.id) || oc.sub || '' };
    } catch (e) { own = null; }
    var c = s.oasis ? alive(s.oasis, now, 60000) : null;
    if (c && c.aud === 'authenticated' && c.sub && c.sub !== s.aside) oasis = { token: s.oasis, sub: c.sub };
    if (own) return !oasis || oasis.sub === own.sub ? own.token : oasis.token;
    if (oasis) return oasis.token;
    return s.wire && alive(s.wire, now, 15000) ? s.wire : '';
  }
  function codeOf(entered, search) {
    if (entered && CODE.test(entered)) return entered;
    var r = '';
    try { r = (new URLSearchParams(search || '').get('r') || '').toLowerCase(); } catch (e) { r = ''; }
    return CODE.test(r) ? r : '';
  }
  /** What the button shows, from the Oasis's convo_state answer and whether her bubble is on screen. */
  function recOf(d, seen) {
    if ((d && d.recording) || seen) return 'on';
    return d && d.starting ? 'starting' : 'off';
  }
  /** The sentence after a press: where the recording goes. Max's words. */
  function savedLine(emailMe, email) {
    return emailMe && email ? 'It will be saved in your Bubble history and sent by email to ' + email + '.' : 'It will be saved in your Bubble history.';
  }
  function startedLine(state) {
    return state === 'recording' ? 'Gigi is recording this convo' : 'Gigi is on her way in to record';
  }
  var pure = { claims: claims, alive: alive, pickToken: pickToken, codeOf: codeOf, recOf: recOf, savedLine: savedLine, startedLine: startedLine };
  if (typeof module === 'object' && module && module.exports) { module.exports = pure; return; }
  if (typeof window === 'undefined' || typeof document === 'undefined' || window.__recordConvo) return;

  // ---- in the page ----
  var W = window, D = document;
  var T = W.__recordConvoTest || {};   // a test page may hand in { fn, sameOrigin, code }
  var FN = T.fn || '/functions/callNotes';
  var SAME = T.sameOrigin !== undefined ? !!T.sameOrigin : location.origin === APP;
  var st = { kind: '', code: T.code || '', guest: false, name: '', wire: '', rec: 'off', seen: false, mine: false, emailMe: false, email: '', callId: '', nudged: '', fastUntil: 0, last: null };
  W.__recordConvo = { state: st, pure: pure };
  var realFetch = W.fetch;

  // Bubbles' own calls to its room service: which room it was let into, and the sign-in it used (read, never changed)
  if (typeof realFetch === 'function') {
    W.fetch = function (input, init) {
      var p = realFetch.apply(W, arguments);
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        if (/\/functions\/v1\/bubble-room(\?|$)/.test(url) && init && typeof init.body === 'string') {
          var body = JSON.parse(init.body);
          var h = init.headers || {};
          var auth = h.authorization || h.Authorization;
          if (auth) st.wire = String(auth).replace(/^Bearer\s+/i, '');
          if (body && body.action === 'enter') {
            p.then(function (res) {
              if (!res.ok) return null;
              return res.clone().json().then(function (d) {
                if (!d || !d.room || !d.token) return;
                st.kind = body.kind || '';
                st.code = st.kind ? '' : String(d.room);
                st.guest = d.guest === true;
                st.name = String(body.name || '');
                st.rec = 'off'; st.mine = false; st.nudged = ''; st.last = null;
                tick();
              });
            }).catch(function () {});
          }
        }
      } catch (e) { /* never in Bubbles' way */ }
      return p;
    };
  }

  var ls = function (k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  var token = function () { return pickToken({ own: ls('bubbles:auth'), oasis: ls('base44_access_token'), aside: ls('bubbles:oasis-aside'), wire: st.wire }, Date.now()); };
  var code = function () { return st.kind ? '' : codeOf(st.code, location.search); };
  var myName = function () { return (st.name || ls('bubbles:name')).slice(0, 40); };
  function call(action, extra) {
    var t = token();
    if (!t) return Promise.resolve({ status: 401, data: { error: 'Sign in to get the recording.' } });
    var body = { action: action, code: code(), clientId: ls('bubbles:client'), name: myName() };
    for (var k in extra || {}) body[k] = extra[k];
    return realFetch.call(W, FN, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { status: r.status, data: d || {} }; }); })
      .catch(function () { return { status: 0, data: { error: 'Could not reach the Oasis. Check your connection and try again.' } }; });
  }

  // ---- how it looks: Bubbles' own tokens and button classes, so it reads as part of the dock ----
  var CSS = [
    '.dock-rec{display:none!important}',
    // the dock's own Share button is the model: a pill with its word on a wide screen, a round icon on a phone
    'nav.dock .dock-btn.rc-btn{aspect-ratio:auto;flex:none;width:auto;height:48px;border-radius:var(--radius-full,999px);padding:0 16px 0 13px;gap:8px;display:inline-flex;align-items:center;font-size:var(--text-md,14px);font-weight:650;line-height:1;white-space:nowrap}',
    '.rc-btn svg{flex:none}',
    'nav.dock .dock-btn.rc-btn[data-rc="on"]{color:var(--alert,#b3261e)}',
    '.rc-btn[data-rc="on"] svg circle:last-child{fill:currentColor}',
    '.rc-btn[data-rc="starting"] svg{animation:rc-pulse 1.4s ease-in-out infinite}',
    '@keyframes rc-pulse{50%{opacity:.35}}',
    '@media (max-width:640px){nav.dock .dock-btn.rc-btn{aspect-ratio:1/1;flex:0 1 auto;min-width:36px;width:48px;height:auto;padding:0;border-radius:50%;display:grid}.rc-word{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}',
    '@media (max-width:360px){nav.dock .dock-btn.rc-btn{width:40px}}',
    '@media (prefers-reduced-motion:reduce){.rc-btn[data-rc="starting"] svg{animation:none}}',
    '.rc-scrim{position:fixed;inset:0;z-index:10050;display:grid;place-items:center;padding:16px;background:rgba(18,48,46,.38)}',
    '.rc-card{width:min(440px,100%);max-height:calc(100svh - 32px);overflow:auto;background:var(--paper,#fff);color:var(--ink,#12302e);border:1px solid var(--hair,#c9e1da);border-radius:24px;box-shadow:var(--shadow-2,0 20px 44px -20px rgba(0,0,0,.4));padding:24px 22px 20px;font-family:inherit}',
    '.rc-card h2{margin:0 0 8px;font-family:var(--font-display,inherit);font-size:24px;line-height:1.15;font-weight:500}',
    '.rc-card p{margin:0 0 10px;font-size:16px;line-height:1.5;color:var(--ink-2,#3d5d59)}',
    '.rc-card p.rc-q{color:var(--ink,#12302e);font-weight:600}',
    '.rc-card p.rc-err{color:var(--alert,#b3261e)}',
    '.rc-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}',
    '.rc-acts .btn{flex:1 1 auto}',
    '.rc-pri{background:var(--button,#0b4f55);color:var(--paper,#fff)}',
    '.rc-sec{background:transparent;color:var(--ink,#12302e);border:1px solid var(--hair-strong,#7e9f98)}',
    '.rc-stop{background:transparent;color:var(--alert,#b3261e);border:1px solid var(--alert,#b3261e)}',
    '.rc-card a{color:var(--button,#0b4f55);font-weight:600;text-underline-offset:3px}',
    '.rc-foot{margin:14px 0 0!important;font-size:14px!important}',
    '.rc-nudge{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--dock-h,64px) + 30px + env(safe-area-inset-bottom));z-index:10040;width:min(420px,calc(100% - 24px));display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:var(--paper,#fff);color:var(--ink,#12302e);border:1px solid var(--hair,#c9e1da);border-radius:20px;box-shadow:var(--shadow-2,0 20px 44px -20px rgba(0,0,0,.4));padding:12px 12px 12px 16px;font-size:15px;line-height:1.4}',
    '.rc-nudge span{flex:1 1 180px}',
    '.rc-nudge .btn{min-height:40px;padding:0 16px;font-size:14px}'
  ].join('\n');
  var ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5" fill="none"/></svg>';
  var el = function (tag, cls, text) { var n = D.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var button = function (cls, text, on) { var b = el('button', 'btn ' + cls, text); b.type = 'button'; b.addEventListener('click', on); return b; };

  // ---- the dialog ----
  var scrim = null, opener = null;
  function close() {
    if (scrim) { scrim.remove(); scrim = null; }
    if (opener && D.contains(opener)) opener.focus();
    opener = null;
  }
  function show(title, lines, acts, foot) {
    var prior = scrim;
    scrim = el('div', 'rc-scrim');
    var card = el('div', 'rc-card');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'rc-title');
    var h = el('h2', '', title); h.id = 'rc-title'; card.appendChild(h);
    (lines || []).forEach(function (l) { card.appendChild(typeof l === 'string' ? el('p', '', l) : el('p', l.cls, l.text)); });
    var row = el('div', 'rc-acts');
    (acts || []).forEach(function (b) { row.appendChild(b); });
    card.appendChild(row);
    if (foot) card.appendChild(foot);
    scrim.appendChild(card);
    scrim.addEventListener('click', function (e) { if (e.target === scrim) close(); });
    scrim.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    D.body.appendChild(scrim);
    if (prior) prior.remove();
    var first = row.querySelector('button');
    if (first) first.focus();
  }
  var historyFoot = function () {
    var p = el('p', 'rc-foot');
    var a = el('a', '', 'Open your Bubble history');
    a.href = HISTORY; a.target = '_top'; a.rel = 'noopener';
    p.appendChild(a);
    return p;
  };
  var working = function (title) { show(title, ['One moment.'], []); };
  var failed = function (r, again) {
    if (r.status === 401) return askSignIn();
    show('That did not work', [{ cls: 'rc-err', text: (r.data && r.data.error) || 'Something went wrong. Try again.' }], [button('rc-pri', 'Try again', again), button('rc-sec', 'Close', close)]);
  };
  function askSignIn() {
    show('Sign in to get the recording', ['The recording, the notes and the action items are saved to your account, so you need to sign in first.'], [
      button('rc-pri', 'Sign in', function () { (W.top || W).location.href = APP + '/login?from_url=' + encodeURIComponent(APP + '/bubbles/' + location.search); }),
      button('rc-sec', 'Cancel', close)
    ]);
  }
  function record(emailMe, wantOnly) {
    working(wantOnly ? 'Adding you' : 'Sending for Gigi');
    call(wantOnly ? 'convo_want' : 'convo_record', { email_me: emailMe }).then(function (r) {
      if (r.status !== 200) return failed(r, function () { record(emailMe, wantOnly); });
      st.mine = true; st.emailMe = r.data.email_me === true; st.email = r.data.email || ''; st.callId = r.data.call_id || st.callId;
      st.rec = r.data.state === 'recording' ? 'on' : 'starting';
      st.fastUntil = Date.now() + 90000;
      paint();
      show(startedLine(r.data.state), [savedLine(st.emailMe, st.email)], [button('rc-pri', 'Done', close)], historyFoot());
    });
  }
  function stop() {
    working('Stopping');
    call('convo_stop').then(function (r) {
      if (r.status !== 200) return failed(r, stop);
      st.rec = 'off'; st.seen = false; st.fastUntil = Date.now() + 30000;
      paint();
      show('Recording stopped', [st.mine ? 'It will be in your Bubble history.' : 'Gigi has left the convo.'], [button('rc-pri', 'Done', close)], st.mine ? historyFoot() : null);
    });
  }
  function pressed(e) {
    opener = e && e.currentTarget ? e.currentTarget : null;
    if (!SAME) {
      return show('Record convo works at app.grateful.gg', ['Open this room there to record it.'], [
        button('rc-pri', 'Open it there', function () { (W.top || W).location.href = APP + '/bubbles/' + location.search; }), button('rc-sec', 'Cancel', close)]);
    }
    if (!token()) return askSignIn();
    var recording = st.rec !== 'off';
    if (recording && st.mine) {
      var acts = [];
      if (!st.emailMe) acts.push(button('rc-pri', 'Send me the notes too', function () { record(true, true); }));
      acts.push(button('rc-stop', 'Stop recording', stop), button('rc-sec', 'Close', close));
      return show(st.rec === 'on' ? 'Gigi is recording this convo' : 'Gigi is on her way in', [savedLine(st.emailMe, st.email)], acts, historyFoot());
    }
    if (recording) {
      return show('Gigi is recording this convo', [{ cls: 'rc-q', text: 'Want the notes and action items?' }], [
        button('rc-pri', 'Yes', function () { record(true, true); }),
        button('rc-sec', 'No, just the recording', function () { record(false, true); }),
        button('rc-stop', 'Stop recording', stop), button('rc-sec', 'Close', close)]);
    }
    show('Record this convo?', ['Gigi joins, says she is recording, and takes notes.', { cls: 'rc-q', text: 'Want the notes and action items?' }], [
      button('rc-pri', 'Yes', function () { record(true, false); }),
      button('rc-sec', 'No, just record', function () { record(false, false); }),
      button('rc-sec', 'Cancel', close)]);
  }

  // ---- the button in the dock, and a word to the people who did not ask ----
  var nudge = null;
  function hideNudge() { if (nudge) { nudge.remove(); nudge = null; } }
  function showNudge() {
    if (nudge || scrim || !st.callId || st.nudged === st.callId) return;
    st.nudged = st.callId;
    nudge = el('div', 'rc-nudge');
    nudge.setAttribute('role', 'status');
    nudge.appendChild(el('span', '', 'Gigi is recording this convo. Want the notes and action items?'));
    nudge.appendChild(button('rc-pri', 'Yes', function () { hideNudge(); record(true, true); }));
    nudge.appendChild(button('rc-sec', 'No thanks', hideNudge));
    D.body.appendChild(nudge);
  }
  function paint() {
    var dock = D.querySelector('nav.dock');
    var b = dock ? dock.querySelector('.rc-btn') : null;
    if (!dock || !code()) { if (b) b.remove(); hideNudge(); return; }
    if (!b) {
      b = el('button', 'dock-btn rc-btn');
      b.type = 'button';
      b.innerHTML = ICON + '<span class="rc-word"></span>';
      b.addEventListener('click', pressed);
      var after = dock.querySelector('.dock-rec') || Array.prototype.filter.call(dock.querySelectorAll('.dock-btn'), function (x) { return x.getAttribute('aria-label') === 'Games'; })[0] || dock.querySelector('.dock-sep') || dock.querySelector('.dock-leave');
      if (after && after.parentNode === dock) dock.insertBefore(b, after); else dock.appendChild(b);
    }
    var word = st.rec === 'on' ? 'Recording' : st.rec === 'starting' ? 'Starting' : 'Record convo';
    if (b.getAttribute('data-rc') !== st.rec) {
      b.setAttribute('data-rc', st.rec);
      b.setAttribute('aria-label', st.rec === 'on' ? 'Gigi is recording this convo' : st.rec === 'starting' ? 'Gigi is on her way in to record' : 'Record convo');
      b.setAttribute('data-tip', st.rec === 'on' ? 'Recording: notes, or stop' : st.rec === 'starting' ? 'Gigi is on her way in' : 'Record convo');
      b.querySelector('.rc-word').textContent = word;
    }
    if (st.rec !== 'on') hideNudge();
  }
  function apply(d) {
    st.last = d;
    st.mine = d.mine === true; st.emailMe = d.email_me === true; st.email = d.email || st.email; st.callId = d.call_id || '';
    st.rec = recOf(d, st.seen);
    paint();
    if (d.recording && !st.mine) showNudge();
  }
  var polling = false, lastPoll = 0;
  function poll() {
    if (polling || !SAME || !code() || !D.querySelector('nav.dock') || D.visibilityState === 'hidden' || !token()) return;
    polling = true; lastPoll = Date.now();
    call('convo_state').then(function (r) { polling = false; if (r.status === 200) apply(r.data); });
  }
  var due = false;
  function tick() {
    if (due) return;
    due = true;
    setTimeout(function () {
      due = false;
      try {
        // her bubble on screen is the quickest sign that it is being recorded
        var seen = Array.prototype.some.call(D.querySelectorAll('.bubble-tag'), function (n) { return (n.textContent || '').trim() === TAKER; });
        if (seen !== st.seen) { st.seen = seen; st.rec = recOf(st.last, seen); if (seen) poll(); }
        paint();
        if (Date.now() - lastPoll > (Date.now() < st.fastUntil ? 4000 : 20000)) poll();
      } catch (e) { /* never in Bubbles' way */ }
    }, 250);
  }
  function start() {
    var style = el('style'); style.textContent = CSS; D.head.appendChild(style);
    new MutationObserver(tick).observe(D.body, { childList: true, subtree: true });
    setInterval(tick, 4000);
    D.addEventListener('visibilitychange', tick);
    tick();
  }
  if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
})();
