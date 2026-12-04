// The pretend sign-in and pretend servers of the local test page (bubbles/dev-test.html, made by install.py --dev,
// never published): the real Bubbles build shows its room on this computer and Record convo can be pressed without
// touching anything live. ?demo=3 opens the pretend room; &rec=on, &mine=1, &fail=403, &origin=other set the scene.
(function () {
  var b64 = function (o) { return btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  var exp = Math.floor(Date.now() / 1000) + 3600;
  var sub = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  var jwt = 'h.' + b64({ sub: sub, exp: exp, aud: 'authenticated', email: 'ana@example.com' }) + '.s';
  var q = new URLSearchParams(location.search);
  var who = q.get('who') || 'in';   // in | out
  localStorage.removeItem('base44_access_token');
  if (who === 'in') localStorage.setItem('bubbles:auth', JSON.stringify({ access_token: jwt, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: exp, user: { id: sub, aud: 'authenticated', email: 'ana@example.com', email_confirmed_at: '2026-01-01T00:00:00Z', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' } }));
  else localStorage.removeItem('bubbles:auth');
  localStorage.setItem('bubbles:client', '11111111-1111-4111-8111-111111111111');
  localStorage.setItem('bubbles:name', 'Ana');
  window.__fake = { log: [], rec: q.get('rec') || 'off', mine: q.get('mine') === '1', fail: q.get('fail') || '' };
  window.__recordConvoTest = { fn: '/fake/callNotes', sameOrigin: q.get('origin') !== 'other', code: 'abcdef1234' };
  var real = window.fetch.bind(window);
  var json = function (status, data) { return Promise.resolve(new Response(JSON.stringify(data), { status: status, headers: { 'content-type': 'application/json' } })); };
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : input.url;
    var body = {}; try { body = JSON.parse((init && init.body) || '{}'); } catch (e) {}
    var f = window.__fake;
    if (/bubble-room/.test(url)) {
      if (body.action === 'me') return who === 'in' ? json(200, { giraffe: true, admin: false, name: 'Ana', email: 'ana@example.com', phone4: '' }) : json(401, { error: 'signin' });
      if (body.action === 'info') return json(200, { live: false, count: 0, cap: 40, recording: false });
      if (body.action === 'enter' && f.enter) return json(200, f.enter);
      return json(200, {});
    }
    if (/auth\.grateful\.gg|\/auth\/v1\//.test(url)) return json(200, { id: sub, aud: 'authenticated', email: 'ana@example.com' });
    if (/\/fake\/callNotes/.test(url)) {
      f.log.push({ action: body.action, code: body.code, clientId: body.clientId, name: body.name, email_me: body.email_me, auth: !!(init.headers && init.headers.authorization) });
      if (f.fail && body.action !== 'convo_state') return json(Number(f.fail), { error: f.fail === '403' ? 'Only someone in the room can record it.' : 'Could not start the recording. Try again.' });
      if (body.action === 'convo_state' && !(init.headers && init.headers.authorization)) return json(200, { recording: f.rec === 'on', starting: f.rec === 'starting' });
      if (body.action === 'convo_state') return json(200, { recording: f.rec === 'on', starting: f.rec === 'starting', call_id: f.rec === 'on' ? 'call1' : '', mine: f.mine, email_me: f.mine && f.emailMe !== false, email: 'ana@example.com' });
      if (body.action === 'convo_record' || body.action === 'convo_want') { var was = f.rec; f.mine = true; f.emailMe = body.email_me !== false; if (f.rec === 'off') f.rec = 'starting'; setTimeout(function () { if (f.rec === 'starting') f.rec = 'on'; }, 6000); return json(200, { state: was === 'on' ? 'recording' : 'starting', call_id: was === 'on' ? 'call1' : undefined, email: 'ana@example.com', email_me: body.email_me !== false, history: '/bubble-history' }); }
      if (body.action === 'convo_stop') { f.rec = 'off'; return json(200, { stopped: true }); }
      return json(400, { error: 'Unknown convo action.' });
    }
    if (init && init.method && init.method !== 'GET') return json(200, {});
    return real(input, init);
  };
})();
