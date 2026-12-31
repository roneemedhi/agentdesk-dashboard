import assert from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

/* Live factory CSP: script-src 'self' https://auth.productbyronee.me,
   no unsafe-inline. External scripts and styles only. */
const html = readFileSync("index.html", "utf8");
const main = readFileSync("src/main.js", "utf8");

test("no inline script bodies, handlers or style attributes", () => {
  for (const [name, src] of [["index.html", html], ["src/main.js", main]]) {
    assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(src), `${name} has an inline script`);
    assert.ok(!/\son\w+\s*=/i.test(src), `${name} has an inline handler`);
    assert.ok(!/\sstyle\s*=/i.test(src), `${name} has an inline style`);
    assert.ok(!/<style[\s>]/i.test(src), `${name} has a style block`);
  }
});

test("pre-paint theme script loads in head before the app module", () => {
  const head = html.split("</head>")[0];
  assert.ok(head.includes('<script src="/theme.js"></script>'), "theme.js must be synchronous in head");
  assert.ok(html.indexOf("/theme.js") < html.indexOf("/src/main.js"));
  const theme = readFileSync("public/theme.js", "utf8");
  assert.ok(theme.includes("agentdesk:theme"), "existing saved theme key must keep working");
  assert.ok(theme.includes("prefers-color-scheme"));
});

test("footer preserved exactly, enquiry only, no payments", () => {
  assert.ok(html.includes("© Ronee Medhi · "));
  assert.ok(html.includes('href="https://productbyronee.me/"'));
  assert.ok(html.includes('href="https://www.linkedin.com/in/roneemedhi/"'));
  assert.ok(!/razorpay|stripe|checkout/i.test(html + main), "no payment code");
});
