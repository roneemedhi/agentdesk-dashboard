import './style.css';
import { capacityEstimate, nextId, sanitiseApprovals, sanitiseRoutines } from './logic.js';
import { createWalkthrough } from './walkthrough.js';

const ENQUIRY_MAILTO = 'mailto:ronee@productbyronee.me?subject=Enquiry%3A%20AgentDesk%20Pro%2C%20%E2%82%B9499&body=Hello%20Ronee%2C%0A%0AI%20am%20enquiring%20about%20AgentDesk%2C%20Pro%2C%20listed%20at%20%E2%82%B9499.%0AApp%3A%20https%3A%2F%2Fagentdesk.productbyronee.me%0APlease%20share%20the%20scope%20and%20next%20steps.%20I%20understand%20online%20payments%20are%20currently%20unavailable%20in%20the%20app%20and%20no%20payment%20is%20being%20made%20through%20this%20enquiry.%0A%0AName%3A%0A';
const LINKEDIN_URL = 'https://www.linkedin.com/in/roneemedhi';
const PORTFOLIO_URL = 'https://productbyronee.me';
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('agentdesk:' + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem('agentdesk:' + k, JSON.stringify(v)); }
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let approvals = sanitiseApprovals(store.get('approvals', null), [
  { id: 1, title: 'Send outreach email draft', detail: 'External send — needs your yes', status: 'pending' },
  { id: 2, title: 'Publish social post draft', detail: 'Public post — needs your yes', status: 'pending' }
]);
let routines = sanitiseRoutines(store.get('routines', null), [
  { name: 'Morning brief', when: 'Daily 8:00am', on: true },
  { name: 'Inbox triage', when: 'Daily 6:30am', on: true },
  { name: 'Weekly review', when: 'Sunday 6:30pm', on: false }
]);
const connectors = [
  ['Email', 'Read, draft, send with approval'], ['Calendar', 'Events, holds, reminders'],
  ['Files & Docs', 'Search and summarise your documents'], ['Chat', 'WhatsApp / Instagram / Threads drafts'],
  ['Code & GitHub', 'Repos, issues, code backup'], ['Enquiries', 'Email, LinkedIn or portfolio contact'],
  ['Browser', 'Research and form filling with approval'], ['Social', 'Drafts only until you approve']
];
const agents = [
  ['Researcher', 'Finds and checks sources'], ['Planner', 'Breaks goals into steps'],
  ['Writer', 'Drafts in your voice'], ['Reviewer', 'Checks facts, tone, risk'],
  ['Operator', 'Executes approved actions only']
];

document.querySelector('#app').innerHTML = `
<nav class="floatnav"><a href="#top">🛰️ AgentDesk</a><a href="#planner">Planner</a><a href="#approvals">Approvals</a><a class="navcta" href="#pro">₹499 Pro enquiry</a></nav>
<div class="wrap" id="top">
<header class="hero">
  <div class="hero-copy"><span class="pill">Free</span><span class="pill">Agentic AI</span><span class="pill">No account needed</span>
  <h1>Agents in orbit.<br>You hold the keys.</h1>
  <p class="sub">Your free agentic AI dashboard: plan a goal into agent steps, simulate a multi-agent team, manage routines and connectors, build research briefs, and approve actions before anything happens. Runs locally — no accounts accessed, no limits bypassed.</p></div>
  <div class="orbit-stage" aria-label="Orbital mission control">
    <canvas id="orbitCanvas">
      ${agents.map(([name]) => `<button type="button">Brief ${name}</button>`).join('')}
    </canvas>
    <div class="orbit-hud"><span id="orbitStatus" role="status">Agents in orbit · tap one to brief it</span></div>
  </div>
  <button class="ghost" id="theme" type="button" aria-pressed="false">🌙 Dark / Light</button>
</header>

<section class="walk" id="walkthrough" aria-labelledby="walkHeading">
<h2 id="walkHeading">Agent workflow walkthrough</h2>
<p class="muted">Fictional demo stations. Orbit the five agent roles and the approval gate, use the hotspots or guided tour, or read the same stations as a plain list. Nothing here sends or publishes.</p>
<div id="walkMount"></div>
</section>

<div class="grid">
<section class="card wide" id="planner"><h2>🧭 Task Planner</h2>
<label for="goal">Your goal</label><input id="goal" placeholder="e.g. Launch my app to 100 users this month" maxlength="160">
<label for="tf">Timeframe</label><select id="tf"><option>Today</option><option selected>This week</option><option>This month</option></select>
<button id="planBtn">Build agent plan</button><button class="ghost" id="shareBtn">Share plan on WhatsApp</button>
<div class="log" id="planOut" role="status" aria-live="polite">Your step-by-step agent plan will appear here.</div></section>

<section class="card"><h2>👥 Multi-Agent Team</h2>
${agents.map(a => `<div class="row"><span><strong>${a[0]}</strong><br><span class="muted">${a[1]}</span></span><span class="pill">ready</span></div>`).join('')}
<button id="simBtn">Simulate team run</button><div class="log" id="simOut" role="status" aria-live="polite">Simulation log will appear here.</div></section>

<section class="card"><h2>⏰ Scheduled Routines</h2><div id="routineList"></div>
<label for="routineName">Routine name</label><input id="routineName" placeholder="New routine name" maxlength="80">
<label for="routineWhen">When</label><select id="routineWhen"><option>Daily 8:00am</option><option>Daily 6:00pm</option><option>Weekly Monday 10:00am</option><option>Weekly Sunday 6:30pm</option></select>
<button id="addRoutine">Add routine</button></section>

<section class="card"><h2>🔌 Connectors Overview</h2>
${connectors.map(c => `<div class="row"><span><strong>${c[0]}</strong><br><span class="muted">${c[1]}</span></span><span class="pill">connect in your AI app</span></div>`).join('')}
<p class="muted">AgentDesk never asks for passwords or keys. Connect services only inside the official app you trust.</p></section>

<section class="card"><h2>🔎 Research Brief Builder</h2>
<label for="researchQ">Research question</label><input id="researchQ" placeholder="Research question" maxlength="160">
<button id="briefBtn">Build brief</button><div class="log" id="briefOut" role="status" aria-live="polite">Your brief outline will appear here.</div></section>

<section class="card" id="approvals"><h2>✅ Approval Queue</h2><div id="approvalList"></div>
<label for="approvalTitle">Action awaiting approval</label><input id="approvalTitle" placeholder="Action awaiting approval" maxlength="120">
<button id="addApproval">Add to queue</button>
<p class="muted">Approving here only updates this dashboard. Nothing is sent or published.</p></section>

<section class="card"><h2>💡 Allowance-Saving Tips</h2><ul>
<li>Batch questions into one message with all context.</li>
<li>Reuse saved plans and templates instead of regenerating.</li>
<li>Ask for outlines first; expand only the chosen option.</li>
<li>Use smaller/faster models for drafts, big models for final checks.</li>
<li>Schedule heavy builds 1–2 per day; protect job-search tasks first.</li>
<li>Keep prompts short: goal, constraints, format, deadline.</li></ul></section>

<section class="card pro-card" id="pro"><h2>⭐ AgentDesk Pro, enquiry only</h2>
<p><span class="price">₹499</span> <span class="muted">listed price, enquiry only</span></p>
<ul><li>Custom agent workflow setup for your goals</li><li>Routine + approval system tailored to you</li><li>Scope and next steps confirmed by reply before anything is agreed</li></ul>
<p>Online payments are currently unavailable in this app, so there is no payment button. To enquire about AgentDesk, Pro, listed at ₹499, contact Ronee first and wait for a reply before paying anything.</p>
<p class="enquiry-options">Enquire: <a class="btn enquiry-cta" href="${ENQUIRY_MAILTO}">Email ronee@productbyronee.me</a> <a class="btn enquiry-cta" href="${LINKEDIN_URL}" target="_blank" rel="noopener noreferrer">LinkedIn</a> <a class="btn enquiry-cta" href="${PORTFOLIO_URL}" target="_blank" rel="noopener noreferrer">productbyronee.me</a></p>
<p class="muted">Free dashboard stays free.</p></section>

<section class="card" id="capacity"><h2>🧮 Approval capacity</h2>
<p class="muted">How much human review time does your queue need, at about 6 minutes per action? Numbers are kept between 0 and 1,000,000, and anything outside that range is explained, never hidden.</p>
<label for="capacityActions">Actions awaiting approval</label>
<input id="capacityActions" type="number" inputmode="numeric" min="0" max="1000000" step="1" value="12">
<button id="capacityBtn" type="button">Estimate review time</button>
<div class="edge-examples" role="group" aria-label="Try edge cases">
<button type="button" class="ghost" data-edge="-50">Try −50</button>
<button type="button" class="ghost" data-edge="0">Try 0</button>
<button type="button" class="ghost" data-edge="1000000">Try 1,000,000</button>
<button type="button" class="ghost" data-edge="999999999">Try 999,999,999</button>
</div>
<div class="log" id="capacityOut" role="status" aria-live="polite"></div></section>

<section class="card"><h2>📋 Policies</h2>
<details><summary>Privacy</summary><p class="muted">Data you type stays in your browser (local storage). No personal data is collected or shared by this page.</p></details>
<details><summary>Terms</summary><p class="muted">Pro is an enquiry-only service. Scope, price and next steps are confirmed in writing before anything is agreed. No earnings or follower growth is promised.</p></details>
<details><summary>Honest limits</summary><p class="muted">AgentDesk plans and simulates agent work. It does not reset or bypass any AI service's usage limits, and does not copy proprietary apps.</p></details>
</section>
</div>
<footer>AgentDesk · Free agentic AI dashboard · Built for approval-first automation.</footer>
</div>`;

const $ = id => document.getElementById(id);
function syncThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $('theme').setAttribute('aria-pressed', String(dark));
  $('theme').textContent = dark ? '☀️ Light' : '🌙 Dark';
}
if (!['light', 'dark'].includes(document.documentElement.dataset.theme)) {
  document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
syncThemeButton();
$('theme').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; store.set('theme', t); syncThemeButton(); };

createWalkthrough($('walkMount'), [
  { name: 'Researcher', body: 'Finds and checks sources before anyone drafts. Fictional demo station.' },
  { name: 'Planner', body: 'Breaks the goal into steps with owners, deadlines and approval points.' },
  { name: 'Writer', body: 'Drafts in your voice, but the draft stays a draft until you say yes.' },
  { name: 'Reviewer', body: 'Checks facts, tone, privacy and risk, and flags anything external.' },
  { name: 'You approve', body: 'The human gate. Approve, edit or reject locally, nothing is sent or published.' },
  { name: 'Operator', body: 'Executes approved actions only, then reports the result back to you.' }
], { core: 'YOU APPROVE' });

function renderCapacity(raw) {
  const r = capacityEstimate(raw);
  $('capacityActions').value = String(r.actions);
  $('capacityOut').textContent = [r.message, r.summary].filter(Boolean).join('\n');
}
$('capacityBtn').onclick = () => renderCapacity($('capacityActions').value);
document.querySelectorAll('[data-edge]').forEach((b) => { b.onclick = () => renderCapacity(b.dataset.edge); });
renderCapacity($('capacityActions').value);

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
    : `<p class="muted">The queue is empty. Add an action to decide whether it should go ahead.</p>
       <div class="row">
         <span><strong>Fictional example</strong><br>Send a launch email to subscribers</span>
         <span><button class="small" disabled>Approve</button> <button class="small ghost" disabled>Reject</button></span>
       </div>`;
  document.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => setApproval(+b.dataset.ok, 'approved'));
  document.querySelectorAll('[data-no]').forEach(b => b.onclick = () => setApproval(+b.dataset.no, 'rejected'));
}
function setApproval(id, status) { approvals = approvals.map(a => a.id === id ? { ...a, status } : a); store.set('approvals', approvals); renderApprovals(); }
$('addApproval').onclick = () => { const t = $('approvalTitle').value.trim(); if (!t) return; approvals.push({ id: nextId(approvals), title: t, detail: 'Needs your yes', status: 'pending' }); store.set('approvals', approvals); $('approvalTitle').value = ''; renderApprovals(); };
renderApprovals();

// Orbital mission-control: agents orbit a task constellation (canvas, procedural)
(function(){
 const cv=document.getElementById('orbitCanvas');if(!cv)return;const ctx=cv.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const status=document.getElementById('orbitStatus');
 const cols=['#2dd4d4','#9a82ff','#ffb454','#ff7ab6','#7ee787'];
 let W=0,H=0,hover=-1,speedBoost=0,lastY=scrollY;
 function size(){const r=cv.parentElement.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
 size();addEventListener('resize',size);
 addEventListener('scroll',()=>{speedBoost=Math.min(2.4,Math.abs(scrollY-lastY)*.01);lastY=scrollY},{passive:true});
 const stars=Array.from({length:90},(_,i)=>({x:(i*73%100)/100,y:(i*37%100)/100,r:.7+(i%3)*.6,ph:i}));
 const tasks=Array.from({length:14},(_,i)=>({a:i/14*6.283,r:.30+((i*29)%10)/10*.16,ph:i*1.3}));
 function agentPos(i,t){const cx=W/2,cy=H/2,R=Math.min(W,H)*(.30+i*.045),a=t*(.32-i*.035)+i*1.256;
  return{x:cx+Math.cos(a)*R,y:cy+Math.sin(a)*R*.62,R,a}}
 // Use the rendered phase so the announced role stays under the pointer, including with reduced motion.
 function pick(e){const r=cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;
  for(let i=0;i<agents.length;i++){const p=agentPos(i,phase);if(Math.hypot(mx-p.x,my-p.y)<34)return i}return -1}
 cv.addEventListener('pointermove',e=>{hover=pick(e);cv.style.cursor=hover>=0?'pointer':'default';
  if(status)status.textContent=hover>=0?agents[hover][0]+' — '+agents[hover][1]+' · tap to brief':'Agents in orbit · tap one to brief it'});
 function brief(i){
  const goal=document.getElementById('goal');
  if(goal&&!goal.value)goal.value='Ask the '+agents[i][0]+' to: ';
  if(status)status.textContent=agents[i][0]+' briefed — finish the goal in the Task Planner below';
  document.getElementById('planner')?.scrollIntoView({behavior:reduced?'auto':'smooth'});
 }
 cv.addEventListener('click',e=>{
  if(e.target!==cv)return;
  const i=pick(e);
  if(i>=0)brief(i);
 });
 // The canvas fallback buttons expose the five drawn roles to keyboards and assistive technology.
 const buttons=cv.querySelectorAll('button');
 buttons.forEach((button,i)=>button.addEventListener('click',()=>{
  brief(i);
  document.getElementById('goal')?.focus({preventScroll:true});
 }));
 const t0=performance.now();let phase=0,prev=t0;
 (function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-prev)/1000);prev=now;
  speedBoost*=.96;if(!reduced)phase+=dt*(1+speedBoost);const t=phase;
  const dark=document.documentElement.dataset.theme==='dark';
  ctx.clearRect(0,0,W,H);
  const bg=ctx.createRadialGradient(W/2,H/2,10,W/2,H/2,Math.max(W,H)*.7);
  bg.addColorStop(0,dark?'#241a52':'#e6e0ff');bg.addColorStop(1,dark?'#0d0a1f':'#f4f2ff');
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  stars.forEach(s=>{ctx.globalAlpha=.35+.35*Math.sin(t*1.6+s.ph);ctx.beginPath();ctx.arc(s.x*W,s.y*H,s.r,0,6.29);ctx.fillStyle=dark?'#cfc6ff':'#6c4cf1';ctx.fill()});
  ctx.globalAlpha=1;const cx=W/2,cy=H/2;
  // orbit rings
  agents.forEach((_,i)=>{const R=Math.min(W,H)*(.30+i*.045);ctx.beginPath();ctx.ellipse(cx,cy,R,R*.62,0,0,6.29);
   ctx.strokeStyle=cols[i]+'55';ctx.lineWidth=1.6;ctx.setLineDash([4,9]);ctx.lineDashOffset=reduced?0:-t*22;ctx.stroke();ctx.setLineDash([])});
  // task constellation + links to nearest agent
  const pts=tasks.map(k=>{const R=Math.min(W,H)*k.r;return{x:cx+Math.cos(k.a+t*.07)*R,y:cy+Math.sin(k.a+t*.07)*R*.62}});
  ctx.strokeStyle=dark?'rgba(154,130,255,.35)':'rgba(108,76,241,.3)';ctx.lineWidth=1;
  pts.forEach((p,i)=>{const q=pts[(i+3)%pts.length];ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()});
  pts.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,3+Math.sin(t*2+i)*1.1,0,6.29);ctx.fillStyle=cols[i%5];ctx.fill()});
  // central core (your desk / approval gate)
  const pulse=reduced?0:Math.sin(t*2.2)*3;
  ctx.beginPath();ctx.arc(cx,cy,34+pulse,0,6.29);ctx.fillStyle=dark?'#171233':'#ffffff';ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle='#6c4cf1';ctx.stroke();
  ctx.fillStyle=dark?'#f2f0ff':'#171233';ctx.font='850 12px system-ui';ctx.textAlign='center';
  ctx.fillText('YOU',cx,cy-2);ctx.font='700 9px ui-monospace,monospace';ctx.fillText('APPROVE',cx,cy+12);
  // agents
  const focused=document.activeElement;
  agents.forEach((a,i)=>{const p=agentPos(i,t);
   ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(p.x,p.y);ctx.strokeStyle=cols[i]+'66';ctx.lineWidth=i===hover?2.6:1.2;ctx.stroke();
   ctx.beginPath();ctx.arc(p.x,p.y,i===hover?25:20,0,6.29);ctx.fillStyle=cols[i];ctx.fill();
   if(buttons[i]===focused){
    ctx.beginPath();ctx.arc(p.x,p.y,25,0,6.29);
    ctx.strokeStyle=dark?'#fff':'#171233';ctx.lineWidth=3;ctx.stroke();
   }
   ctx.beginPath();ctx.arc(p.x-6,p.y-7,6,0,6.29);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fill();
   ctx.fillStyle=dark?'#f2f0ff':'#171233';ctx.font='800 12px system-ui';ctx.fillText(a[0],p.x,p.y+38)});
 })(t0);
})();
