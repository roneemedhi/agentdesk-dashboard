import assert from "node:assert";
import test from "node:test";
import { capacityEstimate, clampNumber, edgeCaseExamples, nextId, sanitiseApprovals, sanitiseRoutines } from "../src/logic.js";

test("clamp 0..1,000,000 with plain explanations", () => {
  assert.equal(clampNumber(-50).value, 0);
  assert.match(clampNumber(-50).message, /cannot be below 0/);
  assert.equal(clampNumber(0).value, 0);
  assert.equal(clampNumber(0).clamped, false);
  assert.equal(clampNumber(1000000).value, 1000000);
  assert.equal(clampNumber(999999999).value, 1000000);
  assert.match(clampNumber(999999999).message, /capped at 1,000,000/);
  for (const bad of [NaN, Infinity, -Infinity, "", "abc", null, undefined]) {
    const r = clampNumber(bad);
    assert.equal(r.value, 0);
    assert.ok(Number.isFinite(r.value));
  }
});

test("capacity estimate never renders NaN or Infinity", () => {
  for (const raw of [-50, 0, 1, 12, 1000000, 999999999, NaN, Infinity]) {
    const r = capacityEstimate(raw);
    assert.ok(Number.isFinite(r.minutes) && Number.isFinite(r.hours));
    assert.ok(!/NaN|Infinity/.test(r.summary + r.message));
  }
  assert.match(capacityEstimate(0).summary, /No actions queued/);
  assert.equal(edgeCaseExamples().length, 4);
});

test("stored approvals and routines are repaired, ids stay unique", () => {
  const a = sanitiseApprovals([{ id: 1, title: "A", status: "weird" }, { id: 1, title: "B" }, null, { title: " " }, "x"], []);
  assert.equal(a.length, 2);
  assert.equal(a[0].status, "pending");
  assert.notEqual(a[0].id, a[1].id);
  assert.deepEqual(sanitiseApprovals("nope", [{ id: 9 }]), [{ id: 9 }]);
  assert.equal(sanitiseRoutines([{ name: "R", on: "yes" }], [])[0].on, false);
  assert.equal(nextId(a), Math.max(...a.map((x) => x.id)) + 1);
  assert.equal(nextId([]), 1);
});
