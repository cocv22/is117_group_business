/* Run with node --test tests/*.test.cjs. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
function page(name) { return fs.readFileSync(path.join(root, name), "utf8"); }

test("Review 4 Improve has a direct anchor and both live demo links", () => {
  const html = page("improve.html");
  assert.match(html, /<main id="improve" tabindex="-1">/);
  assert.match(html, /href="version-a\.html"/);
  assert.match(html, /href="version-b\.html"/);
  assert.match(html, /href="https:\/\/github\.com\/cocv22\/is117_group_business"/);
});

test("Improve records actual feedback, code fix and narrowly scoped retry", () => {
  const html = page("improve.html");
  assert.match(html, /issues\/18/);
  assert.match(html, /pull\/25/);
  assert.match(html, /the same outside-team student retried hour selection/i);
  assert.match(html, /entire second end-to-end save\/reload task has not yet been separately documented/i);
  assert.match(html, /issues\/33/);
  assert.match(html, /Cesar Carrillo.*cocv22/);
  assert.match(html, /Aswath.*Asu245/);
  assert.match(html, /ChatGPT and Codex assisted/);
});

test("Homepage and Build A/B both link to Improve", () => {
  assert.match(page("index.html"), /href="improve\.html#improve"/);
  assert.match(page("build.html"), /href="improve\.html#improve"/);
});
