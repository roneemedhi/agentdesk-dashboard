import './style.css';

const RAZORPAY = 'https://razorpay.me/@roneemedhilabs';
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('agentdesk:' + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem('agentdesk:' + k, JSON.stringify(v)); }
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let approvals = store.get('approvals', [
  { id: 1, title: 'Send outreach email draft', detail: 'External send — needs your yes', status: 'pending' },
  { id: 2, title: 'Publish social post draft', detail: 'Public post — needs your yes', status: 'pending' }
]);
let routines = store.get('routines', [
  { name: 'Morning brief', when: 'Daily 8:00am', on: true },
  { name: 'Inbox triage', when: 'Daily 6:30am', on: true },
  { name: 'Weekly review', when: 'Sunday 6:30pm', on: false }
]);
const connectors = [
  ['Email', 'Read, draft, send with approval'], ['Calendar', 'Events, holds, reminders'],
  ['Files & Docs', 'Search and summarise your documents'], ['Chat', 'WhatsApp / Instagram / Threads drafts'],
  ['Code & GitHub', 'Repos, issues, code backup'], ['Payments', 'Razorpay link, manual activation'],
  ['Browser', 'Research and form filling with approval'], ['Social', 'Drafts only until you approve']
];
const agents = [
  ['Researcher', 'Finds and checks sources'], ['Planner', 'Breaks goals into steps'],
  ['Writer', 'Drafts in your voice'], ['Reviewer', 'Checks facts, tone, risk'],
  ['Operator', 'Executes approved actions only']
];

document.querySelector('#app').innerHTML = `
<div class="wrap">
<header class="hero">
  <div class="hero-copy"><span class="pill">Free</span><span class="pill">Agentic AI</span><span class="pill">No account needed</span>
  <h1>🤖 AgentDesk</h1>
  <p class="sub">Your free agentic AI dashboard: plan a goal into agent steps, simulate a multi-agent team, manage routines and connectors, build research briefs, and approve actions before anything happens. Runs locally — no accounts accessed, no limits bypassed.</p></div>
  <div class="hero-art" aria-hidden="true"><svg viewBox="0 0 520 300" role="img" aria-label="Original illustration of agents orbiting a central desk">
<defs><linearGradient id="adg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#00c2c2"/></linearGradient></defs>
<circle cx="260" cy="150" r="118" fill="none" stroke="url(#adg)" stroke-width="2" stroke-dasharray="4 10" opacity=".65"/>
<circle cx="260" cy="150" r="78" fill="none" stroke="url(#adg)" stroke-width="2" opacity=".35"/>
<rect x="196" y="104" width="128" height="92" rx="18" fill="var(--surface)" stroke="url(#adg)" stroke-width="3"/>
<rect x="216" y="126" width="88" height="10" rx="5" fill="url(#adg)"/><rect x="216" y="148" width="60" height="8" rx="4" fill="var(--muted)" opacity=".55"/><rect x="216" y="166" width="74" height="8" rx="4" fill="var(--muted)" opacity=".35"/>
<circle cx="260" cy="86" r="17" fill="#2dd4d4"/><circle cx="378" cy="150" r="15" fill="#7c5cff"/><circle cx="260" cy="224" r="15" fill="#ffb454"/><circle cx="142" cy="150" r="15" fill="#ff7ab6"/>
<path d="M260 103v1M361 150h-37M260 209v-13M157 150h39" stroke="url(#adg)" stroke-width="3" stroke-linecap="round"/>
<g font-family="ui-monospace,monospace" font-size="13" fill="var(--muted)"><text x="228" y="58">PLAN</text><text x="392" y="155">RUN</text><text x="222" y="262">APPROVE</text><text x="72" y="155">RESEARCH</text></g>
</svg></div>
  <button class="ghost" id="theme">🌙 Dark / Light</button>
</header>

<div class="grid">
<section class="card wide"><h2>🧭 Task Planner</h2>
<label>Your goal</label><input id="goal" placeholder="e.g. Launch my app to 100 users this month" maxlength="160">
<label>Timeframe</label><select id="tf"><option>Today</option><option selected>This week</option><option>This month</option></select>
<button id="planBtn">Build agent plan</button><button class="ghost" id="shareBtn">Share plan on WhatsApp</button>
<div class="log" id="planOut">Your step-by-step agent plan will appear here.</div></section>

<section class="card"><h2>👥 Multi-Agent Team</h2>
${agents.map(a => `<div class="row"><span><strong>${a[0]}</strong><br><span class="muted">${a[1]}</span></span><span class="pill">ready</span></div>`).join('')}
<button id="simBtn">Simulate team run</button><div class="log" id="simOut">Simulation log will appear here.</div></section>

<section class="card"><h2>⏰ Scheduled Routines</h2><div id="routineList"></div>
<input id="routineName" placeholder="New routine name" maxlength="80">
<select id="routineWhen"><option>Daily 8:00am</option><option>Daily 6:00pm</option><option>Weekly Monday 10:00am</option><option>Weekly Sunday 6:30pm</option></select>
<button id="addRoutine">Add routine</button></section>

<section class="card"><h2>🔌 Connectors Overview</h2>
${connectors.map(c => `<div class="row"><span><strong>${c[0]}</strong><br><span class="muted">${c[1]}</span></span><span class="pill">connect in your AI app</span></div>`).join('')}
<p class="muted">AgentDesk never asks for passwords or keys. Connect services only inside the official app you trust.</p></section>

<section class="card"><h2>🔎 Research Brief Builder</h2>
<input id="researchQ" placeholder="Research question" maxlength="160">
<button id="briefBtn">Build brief</button><div class="log" id="briefOut">Your brief outline will appear here.</div></section>

<section class="card"><h2>✅ Approval Queue</h2><div id="approvalList"></div>
<input id="approvalTitle" placeholder="Action awaiting approval" maxlength="120">
<button id="addApproval">Add to queue</button>
<p class="muted">Approving here only updates this dashboard. Nothing is sent or published.</p></section>

<section class="card"><h2>💡 Allowance-Saving Tips</h2><ul>
<li>Batch questions into one message with all context.</li>
<li>Reuse saved plans and templates instead of regenerating.</li>
<li>Ask for outlines first; expand only the chosen option.</li>
<li>Use smaller/faster models for drafts, big models for final checks.</li>
<li>Schedule heavy builds 1–2 per day; protect job-search tasks first.</li>
<li>Keep prompts short: goal, constraints, format, deadline.</li></ul></section>

<section class="card pro-card"><h2>⭐ AgentDesk Pro</h2>
<p><span class="price">₹499</span> <span class="muted">one-time enquiry</span></p>
<ul><li>Custom agent workflow setup for your goals</li><li>Routine + approval system tailored to you</li><li>Manual activation after payment verification</li></ul>
<a class="btn" href="${RAZORPAY}" target="_blank" rel="noopener">Pay ₹499 via Razorpay</a>
<p class="muted">Enter exact amount ₹499 and note “AgentDesk Pro”. Activation is manual after verification. Free dashboard stays free.</p></section>

<section class="card"><h2>📋 Policies</h2>
<details><summary>Privacy</summary><p class="muted">Data you type stays in your browser (local storage). No personal data is collected or shared by this page.</p></details>
<details><summary>Terms & refunds</summary><p class="muted">Pro is a manual enquiry service. If we cannot deliver, contact us for a refund review. No earnings or follower growth is promised.</p></details>
<details><summary>Honest limits</summary><p class="muted">AgentDesk plans and simulates agent work. It does not reset or bypass any AI service's usage limits, and does not copy proprietary apps.</p></details>
</section>
</div>
<footer>AgentDesk · Free agentic AI dashboard · Built for approval-first automation.</footer>
</div>`;

const $ = id => document.getElementById(id);
const theme = store.get('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.documentElement.dataset.theme = theme;
$('theme').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; store.set('theme', t); };

function buildPlan() {
  const goal = $('goal').value.trim() || 'your goal';
  const tf = $('tf').value;
  return `Goal: ${goal} (${tf})\n\n1. Researcher — gather facts, competitors, constraints (web search)\n2. Planner — split into daily steps with owners and deadlines\n3. Writer — draft outreach / content / documents\n4. Reviewer — fact-check, tone, privacy and risk check\n5. YOU approve — external sends, posts, spending\n6. Operator — execute approved actions, report results\n\nSchedule: Day 1 research+plan · Days 2–4 build/draft · Day 5 review+approve · Then launch and measure.`;
}
$('planBtn').onclick = () => { $('planOut').textContent = buildPlan(); };
$('shareBtn').onclick = () => {
  const text = encodeURIComponent('My AgentDesk plan:\n' + buildPlan());
  window.open('https://wa.me/?text=' + text, '_blank', 'noopener');
};
$('simBtn').onclick = () => {
  $('simOut').textContent = agents.map((a, i) => `${i + 1}. ${a[0]}: ${a[1]} … done ✓`).join('\n') + '\n\nResult ready for your approval. Nothing external was done.';
};
$('briefBtn').onclick = () => {
  const q = $('researchQ').value.trim() || 'your question';
  $('briefOut').textContent = `Research brief: ${q}\n\nSources to check: official docs, recent news, community discussions, pricing pages\nOutline: 1) Answer in one line 2) Evidence with links 3) Options compared 4) Recommendation 5) Risks/unknowns\nDeliverable: 1-page brief + decision checklist`;
};

function renderRoutines() {
  $('routineList').innerHTML = routines.map((r, i) =>
    `<div class="row"><span><strong>${esc(r.name)}</strong><br><span class="muted">${esc(r.when)}</span></span>
     <button class="small ghost" data-r="${i}">${r.on ? 'On ✓' : 'Off'}</button></div>`).join('');
  document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { routines[+b.dataset.r].on = !routines[+b.dataset.r].on; store.set('routines', routines); renderRoutines(); });
}
$('addRoutine').onclick = () => { const n = $('routineName').value.trim(); if (!n) return; routines.push({ name: n, when: $('routineWhen').value, on: true }); store.set('routines', routines); $('routineName').value = ''; renderRoutines(); };
renderRoutines();

function renderApprovals() {
  $('approvalList').innerHTML = approvals.length ? approvals.map(a =>
    `<div class="row"><span><strong>${esc(a.title)}</strong><br><span class="muted">${esc(a.detail)} · ${esc(a.status)}</span></span>
     ${a.status === 'pending' ? `<span><button class="small" data-ok="${a.id}">Approve</button><button class="small ghost" data-no="${a.id}">Reject</button></span>` : ''}</div>`).join('')
    : '<p class="muted">Queue empty.</p>';
  document.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => setApproval(+b.dataset.ok, 'approved'));
  document.querySelectorAll('[data-no]').forEach(b => b.onclick = () => setApproval(+b.dataset.no, 'rejected'));
}
function setApproval(id, status) { approvals = approvals.map(a => a.id === id ? { ...a, status } : a); store.set('approvals', approvals); renderApprovals(); }
$('addApproval').onclick = () => { const t = $('approvalTitle').value.trim(); if (!t) return; approvals.push({ id: Date.now(), title: t, detail: 'Needs your yes', status: 'pending' }); store.set('approvals', approvals); $('approvalTitle').value = ''; renderApprovals(); };
renderApprovals();
