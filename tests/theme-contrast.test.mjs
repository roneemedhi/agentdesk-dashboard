import assert from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync("src/style.css", "utf8");
function tokens(block) {
  const out = {};
  for (const m of block.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})/gi)) out[m[1]] = m[2];
  return out;
}
const light = tokens(css.split('html[data-theme="dark"]')[0]);
const dark = { ...light, ...tokens(css.split('html[data-theme="dark"]')[1].split("}")[0]) };
function lum(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

for (const [name, t] of [["light", light], ["dark", dark]]) {
  test(`${name} theme text pairs meet WCAG AA, borders/focus at least 3:1`, () => {
    for (const fg of ["--text", "--muted"]) {
      for (const bg of ["--bg", "--surface"]) {
        assert.ok(ratio(t[fg], t[bg]) >= 4.5, `${name} ${fg} on ${bg} is ${ratio(t[fg], t[bg]).toFixed(2)}`);
      }
    }
    for (const bg of ["--accent", "--accent2"]) {
      assert.ok(ratio(t["--on-accent"], t[bg]) >= 4.5, `${name} on-accent on ${bg}`);
    }
    for (const fg of ["--border", "--focus"]) {
      for (const bg of ["--bg", "--surface"]) {
        assert.ok(ratio(t[fg], t[bg]) >= 3, `${name} ${fg} on ${bg} is ${ratio(t[fg], t[bg]).toFixed(2)}`);
      }
    }
  });
}
