// The words and facts every design shares: Tom's page as it is live (app.grateful.gg/ai/bootcamp8/team/tom).
// Copy is the live Bootcamp 8 copy (src/lib/bootcamp8Copy.js); prices are the team checkout's ($1,440 a seat, 3 by default).
window.B8 = {
  live: 'https://app.grateful.gg/ai/bootcamp8/team/tom#register',
  team: 'Tom',
  seat: 1440, seats: 3, min: 1, max: 10,
  when: 'Jan 23 & 24', time: '12pm to 6pm', where: 'Venice',
  dates: 'Saturday and Sunday, January 23 and 24',
  lead: 'Become a Claude Code', words: ['Master', 'Sensei', 'Wizard', 'Superhero'],
  sub: 'Your own team of agents, working by Sunday.',
  offer: 'A two-day Claude Code bootcamp with Benza Maman. No technical background needed.',
  guarantee: 'Build a working agent, or your money back.',
  benza: { name: 'Benza Maman', c: ['#1 AI instructor on Udemy', '500,000+ students', 'Programs for Samsung, Apple, Pepsi and Nike'] },
  days: [
    { day: 'Saturday', title: 'Saturday, you switch it on.', img: 'img/teach.jpg?v=2', alt: 'Benza teaching at the screen', blocks: [
      ['Early afternoon', 'Systems check, then the Claude mini course', 'Claude, connectors and skills, live, with your inbox, calendar and payments plugged in.'],
      ['Late afternoon', 'Your first routine, switched on', 'An autonomous workflow built against your real business. It keeps running overnight while you sleep.']] },
    { day: 'Sunday', title: 'Sunday, your agents go live.', img: 'img/couch.jpg?v=2', alt: 'Students building on laptops on the couch', blocks: [
      ['Early afternoon', 'The CEO workflow and your agent dashboard', 'Map every workflow worth automating, pick the ones that matter this quarter, and set the rules your agents run under.'],
      ['Late afternoon', 'Deploy, then graduate', 'The rest of your agents, templated with Claude Code best practices, so you add the next one yourself and run it all from your phone.']] },
  ],
  night: ['Saturday night', 'Your first agent runs overnight.'],
  agentsTitle: '60+ agents, installed on day one.',
  agents: [
    ['Command center', 'A CEO agent that holds your goals, a morning brief, a reviewer that checks every draft, one view of every project'],
    ['Inbox and messages', 'Who needs a reply today, drafts in your voice, follow-ups that never slip'],
    ['Sales and CRM', 'Follow-ups by segment, your CRM kept current, Instagram comments turned into conversations'],
    ['Email marketing', 'Campaigns and sequences from one sentence, copy rewritten when opens drop, results checked'],
    ['Content and social', 'Scripts, reels and newsletters in your voice, posts scheduled, competitors watched'],
    ['Finance and billing', 'Invoices from one sentence, revenue snapshots, a 90-day cash view, payments reconciled'],
    ['Operations and events', 'Who is owed what, events posted everywhere at once, meetings booked, your tools connected'],
    ['Setup and upkeep', 'An interview that configures it all, a daily check that every automation still runs, AI costs watched'],
  ],
  includes: [
    ['2 days', 'building with Benza and the team, in person in Venice'],
    ['60+', 'AI agents on your own laptop'],
    ['Gigi', 'installs AgentOS on each laptop before the weekend'],
    ['3 months', 'of AI School Pro: weekly calls, Gigi’s coaching, Q&A and updates'],
    ['For life', 'the private group'],
  ],
  quotes: [
    ['I got exactly what I wanted, which was I wanted to feel empowered.', 'Sebastian', 'Growth marketing agency and a personal brand podcast', 'img/seb.jpg?v=2'],
    ['Anything that I can do on a computer, Claude can do on a computer for me.', 'Eric Luke', 'Runs short-term rentals in Venice', 'img/eric.jpg?v=2'],
  ],
  faq: [
    ['Where is it?', 'In person in Venice, Saturday and Sunday, January 23 and 24.'],
    ['What happens before the weekend?', 'A guided install with Gigi, our AI coach, so each person arrives with everything set up and ready to build.'],
    ['Do my people need to be technical?', 'No. Everything is installed before you arrive, and Benza and the team are in the room to help you build.'],
    ['How do my teammates get their seats?', 'Right after you pay, add each person’s name, email and phone. Each gets their own email with their seat and their setup line from Gigi.'],
    ['What if it doesn’t work for us?', 'If you don’t have at least one working agent by the end, email gigi@grateful.gg and we’ll refund you in full.'],
    ['What happens after the weekend?', 'Every seat comes with 3 months of AI School Pro: weekly live calls with Benza, private coaching with Gigi, community Q&A and AgentOS updates.'],
  ],
};
window.usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
// The review bar every design carries (Max, 2026-12-01: a way back and a switch on every option); hidden inside the
// phones on the options page, where the page around it does that job.
window.reviewBar = (me) => {
  if (window.self !== window.top) return;
  const b = document.createElement('nav');
  b.setAttribute('aria-label', 'Design review');
  b.style.cssText = 'display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px max(4vw,12px);background:#111;color:#fff;font:600 13px/1.2 system-ui,-apple-system,sans-serif';
  const a = (href, t, on) => `<a href="${href}" style="color:#fff;text-decoration:none;padding:8px 11px;border-radius:999px;${on ? 'background:#fff;color:#111' : 'background:#2a2a2a'}">${t}</a>`;
  b.innerHTML = a('index.html', '← All 4', false) + ['a', 'b', 'c', 'd'].map((k) => a(`${k}.html`, k.toUpperCase(), k === me)).join('') +
    `<span style="flex:1"></span>` + a(window.B8.live, 'Live page ↗', false);
  document.body.prepend(b);
};
// A seat stepper any design can wire: returns the current count; calls draw(n) on every change.
window.seatStepper = (minus, plus, draw) => {
  let n = window.B8.seats;
  const set = (v) => { n = Math.max(window.B8.min, Math.min(window.B8.max, v)); minus.disabled = n <= window.B8.min; plus.disabled = n >= window.B8.max; draw(n); };
  minus.addEventListener('click', () => set(n - 1));
  plus.addEventListener('click', () => set(n + 1));
  set(n);
  return () => n;
};
// Pay in a preview: say so plainly and offer the live checkout (never a button that silently does nothing).
window.previewPay = (form, note) => form.addEventListener('submit', (e) => {
  e.preventDefault();
  note.hidden = false;
  note.innerHTML = `This is a design preview, so nothing is charged here. <a href="${window.B8.live}">Open the live checkout ↗</a>`;
});
