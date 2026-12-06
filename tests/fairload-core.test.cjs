/* Run from repository root: node --test tests/fairload-core.test.cjs
 * No external packages required.
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const context = { window: {} };
const source = fs.readFileSync(path.join(__dirname, "..", "fairload-core.js"), "utf8");
vm.runInNewContext(source, context, { filename: "fairload-core.js" });
const core = context.window.FairLoadCore;

test("initial sample shows 8h/2h of unfinished tasks", () => {
  const totals = core.calculateWorkloads(core.createDemo());
  assert.equal(totals[0].assignedHours, 8);
  assert.equal(totals[1].assignedHours, 2);
  assert.equal(totals[0].percent, 100);
  assert.equal(totals[1].percent, 25);
});

test("manual 3-hour reassignment produces 5h/5h when availability is equal", () => {
  const project = core.createDemo();
  project.tasks[0].ownerId = "member-b";
  const totals = core.calculateWorkloads(project);
  assert.equal(totals[0].assignedHours, 5);
  assert.equal(totals[1].assignedHours, 5);
  assert.equal(totals[0].percent, 62.5);
  assert.equal(totals[1].percent, 62.5);
});

test("same task hours can represent unequal loads when availability differs", () => {
  const project = core.createDemo();
  project.tasks[0].ownerId = "member-b";
  project.members[1].availableHours = 4;
  const totals = core.calculateWorkloads(project);
  assert.equal(totals[0].percent, 62.5);
  assert.equal(totals[1].percent, 125);
  assert.equal(totals[1].isOverCapacity, true);
});

test("completed tasks no longer count as unfinished effort", () => {
  const project = core.createDemo();
  project.tasks[0].status = "completed";
  const totals = core.calculateWorkloads(project);
  assert.equal(totals[0].assignedHours, 5);
  assert.equal(core.canTransfer(project.tasks[0]), false);
});

test("tasks not marked transferable cannot move", () => {
  const project = core.createDemo();
  project.tasks[0].transferable = false;
  assert.equal(core.canTransfer(project.tasks[0]), false);
});

test("empty, zero, negative, nonnumeric and overprecise hours are invalid", () => {
  for (const value of ["", null, 0, -1, "invalid", 0.001, Infinity]) {
    assert.equal(core.validateHours(value), null);
  }
  assert.equal(core.validateHours("1.25"), 1.25);
  assert.equal(core.formatHours(1.25), "1.25h");
});
