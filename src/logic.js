/* Pure logic for AgentDesk. No DOM, so node --test can cover the edges. */
export const MAX_INPUT = 1000000;

/* Clamp any numeric input to 0..1,000,000 with a plain explanation.
   Zero stays zero, negatives become 0, over-cap becomes 1,000,000,
   and NaN/Infinity/blank never reach the page. */
export function clampNumber(raw, label = 'Value') {
  const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').trim());
  if (!Number.isFinite(n)) {
    return { value: 0, clamped: true, message: `${label} was not a usable number, so it was treated as 0. Enter a number from 0 to 1,000,000.` };
  }
  if (n < 0) {
    return { value: 0, clamped: true, message: `${label} cannot be below 0, so ${formatNumber(n)} was treated as 0.` };
  }
  if (n > MAX_INPUT) {
    return { value: MAX_INPUT, clamped: true, message: `${label} is capped at 1,000,000, so ${formatNumber(n)} was treated as 1,000,000.` };
  }
  return { value: n, clamped: false, message: '' };
}

export function formatNumber(n) {
  if (!Number.isFinite(n)) return '0';
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
}

/* Approval capacity: about 6 minutes of human review per queued action. */
export function capacityEstimate(rawActions) {
  const { value: actions, clamped, message } = clampNumber(rawActions, 'Actions awaiting approval');
  const minutes = actions * 6;
  const hours = minutes / 60;
  let summary;
  if (actions === 0) {
    summary = 'No actions queued, so no review time is needed. Add an action below when an agent drafts something external.';
  } else if (minutes < 60) {
    summary = `${formatNumber(actions)} action${actions === 1 ? '' : 's'} at about 6 minutes each is roughly ${formatNumber(minutes)} minutes of human review.`;
  } else {
    summary = `${formatNumber(actions)} actions at about 6 minutes each is roughly ${formatNumber(hours)} hours of human review. Batch the low-risk ones and keep the external sends one by one.`;
  }
  return { actions, minutes, hours, clamped, message, summary };
}

export function edgeCaseExamples() {
  return [-50, 0, 1000000, 999999999].map((raw) => {
    const r = capacityEstimate(raw);
    return { raw, actions: r.actions, note: r.message || r.summary };
  });
}

/* Repair stored data instead of trusting it: wrong shapes, duplicate ids
   and unknown statuses used to be able to break rendering. */
export function sanitiseApprovals(list, fallback = []) {
  if (!Array.isArray(list)) return fallback;
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const title = String(item.title ?? '').trim().slice(0, 120);
    if (!title) continue;
    let id = Number(item.id);
    if (!Number.isFinite(id) || seen.has(id)) id = out.length ? Math.max(...out.map((a) => a.id)) + 1 : 1;
    seen.add(id);
    out.push({
      id,
      title,
      detail: String(item.detail ?? 'Needs your yes').slice(0, 160),
      status: ['pending', 'approved', 'rejected'].includes(item.status) ? item.status : 'pending'
    });
  }
  return out;
}

export function sanitiseRoutines(list, fallback = []) {
  if (!Array.isArray(list)) return fallback;
  const out = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const name = String(item.name ?? '').trim().slice(0, 80);
    if (!name) continue;
    out.push({ name, when: String(item.when ?? 'Daily 8:00am').slice(0, 60), on: item.on === true });
  }
  return out;
}

export function nextId(list) {
  const ids = (Array.isArray(list) ? list : []).map((a) => Number(a?.id)).filter(Number.isFinite);
  return ids.length ? Math.max(...ids) + 1 : 1;
}
