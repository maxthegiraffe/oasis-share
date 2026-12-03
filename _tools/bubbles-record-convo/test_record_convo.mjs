// Run: node _tools/bubbles-record-convo/test_record_convo.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { alive, claims, codeOf, pickToken, recOf, savedLine, startedLine } = createRequire(import.meta.url)('./record-convo.js');

const NOW = Date.parse('2026-12-08T18:00:00Z');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = (c) => `h.${b64(c)}.s`;
const inMin = (m) => Math.floor(NOW / 1000) + m * 60;

assert.deepEqual(claims(jwt({ sub: 'a', exp: 5 })), { sub: 'a', exp: 5 });
assert.equal(claims('not a token'), null);
assert.equal(claims(''), null);
assert.ok(alive(jwt({ exp: inMin(10) }), NOW, 60000));
assert.equal(alive(jwt({ exp: inMin(0.5) }), NOW, 60000), null);
assert.equal(alive(jwt({ sub: 'x' }), NOW, 0), null);

// the sign-in: Bubbles' own unless the Oasis is signed in as someone else; set-aside and run-out ones never
const own = (sub, min = 30) => JSON.stringify({ access_token: jwt({ sub, exp: inMin(min), aud: 'authenticated' }), user: { id: sub } });
const oasis = (sub, min = 30) => jwt({ sub, exp: inMin(min), aud: 'authenticated' });
const pick = (s) => { const t = pickToken({ own: '', oasis: '', aside: '', wire: '', ...s }, NOW); return t ? claims(t).sub : ''; };
assert.equal(pick({}), '');
assert.equal(pick({ own: own('me') }), 'me');
assert.equal(pick({ oasis: oasis('me') }), 'me');
assert.equal(pick({ own: own('me'), oasis: oasis('me') }), 'me');
assert.equal(pick({ own: own('old-me'), oasis: oasis('me-now') }), 'me-now');
assert.equal(pick({ oasis: oasis('me'), aside: 'me' }), '');
assert.equal(pick({ own: own('me', 0), oasis: oasis('me', 0) }), '');
assert.equal(pick({ oasis: jwt({ sub: 'me', exp: inMin(30), aud: 'anon' }) }), '');
assert.equal(pick({ own: '{not json', wire: oasis('seen') }), 'seen');
assert.equal(pick({ wire: oasis('seen', 0) }), '');

// the room: the one Bubbles was let into, else the link's
assert.equal(codeOf('abcdef1234', '?r=zzzzzz9999'), 'abcdef1234');
assert.equal(codeOf('', '?r=ABCdef12&p=x.y'), 'abcdef12');
assert.equal(codeOf('', '?r=abc'), '');
assert.equal(codeOf('', ''), '');
assert.equal(codeOf('ai-2026-12-03', ''), '');

assert.equal(recOf({ recording: true }, false), 'on');
assert.equal(recOf(null, true), 'on');
assert.equal(recOf({ recording: false, starting: true }, false), 'starting');
assert.equal(recOf({ recording: false, starting: false }, false), 'off');
assert.equal(recOf(null, false), 'off');

// Max's words: saved in their bubble history & sent via email to the one on the account
assert.equal(savedLine(true, 'ana@example.com'), 'It will be saved in your Bubble history and sent by email to ana@example.com.');
assert.equal(savedLine(false, 'ana@example.com'), 'It will be saved in your Bubble history.');
assert.equal(savedLine(true, ''), 'It will be saved in your Bubble history.');
assert.equal(startedLine('recording'), 'Gigi is recording this convo');
assert.equal(startedLine('starting'), 'Gigi is on her way in to record');
for (const s of [savedLine(true, 'a@b.c'), startedLine('starting')]) assert.ok(!/[–—]/.test(s));

console.log('record-convo: ok');
