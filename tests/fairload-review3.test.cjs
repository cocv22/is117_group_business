/* Run with node --test tests/*.test.cjs. */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const key = (version) => "fairload-demo-plan-v1-" + version;

function demo() {
  const records = new Map();
  const localStorage = {
    getItem(name) { return records.get(name) ?? null; },
    setItem(name, value) { records.set(name, value); },
    removeItem(name) { records.delete(name); }
  };
  const context = { window: { localStorage } };
  for (const filename of ["fairload-core.js", "fairload-storage.js", "version-b.js"]) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", filename), "utf8"), context, { filename });
  }
  const { FairLoadCore: core, FairLoadStorage: storage, FairLoadGuidance: guidance } = context.window;
  return { core, storage, guidance, records, localStorage, state: core.createDemo() };
}

test("the common fixture suggests the first eligible 3h task without changing the owners", () => {
  const { guidance, state } = demo();
  const startingOwners = Array.from(state.tasks, task => task.ownerId);
  const moves = guidance.findMoves(state);
  assert.deepEqual(Array.from(moves, move => move.task.id), ["task-1", "task-2", "task-3"]);
  assert.equal(moves[0].to.id, "member-b");
  assert.equal(moves[0].fromHours, 5);
  assert.equal(moves[0].toHours, 5);
  assert.deepEqual(Array.from(state.tasks, task => task.ownerId), startingOwners);
});

test("completed and locked tasks are excluded and a recipient is never overloaded", () => {
  const { guidance, state } = demo();
  state.tasks[0].status = "completed";
  state.tasks[1].transferable = false;
  state.members[1].availableHours = 4;
  assert.equal(guidance.findMoves(state).length, 0);
  state.members[1].availableHours = 8;
  assert.deepEqual(Array.from(guidance.findMoves(state), move => move.task.id), ["task-3"]);
  state.tasks[2].ownerId = "member-b";
  assert.equal(guidance.findMoves(state).length, 0);
});

test("an already balanced plan has no suitable move", () => {
  const { guidance, state } = demo();
  state.tasks[0].ownerId = "member-b";
  assert.equal(guidance.findMoves(state).length, 0);
});

test("saved plans preserve task fields and availability under separate keys", () => {
  const { storage, state, records } = demo();
  assert.equal(storage.load("A"), null);
  state.tasks[0].ownerId = "member-b";
  state.tasks[0].estimatedHours = 2.25;
  state.tasks[0].difficulty = 7;
  state.members[1].availableHours = 6;
  storage.save("A", state);

  assert.equal(storage.load("A").tasks[0].ownerId, "member-b");
  assert.equal(storage.load("A").tasks[0].estimatedHours, 2.25);
  assert.equal(storage.load("A").tasks[0].difficulty, 7);
  assert.equal(storage.load("A").tasks[1].difficulty, undefined);
  assert.equal(storage.load("A").members[1].availableHours, 6);
  assert.equal(storage.load("B"), null);
  const saved = JSON.parse(records.get(key("A")));
  assert.equal(saved.schemaVersion, 1);
  assert.equal(saved.version, "A");
  assert.ok(Number.isFinite(Date.parse(saved.savedAt)));

  storage.save("B", state);
  storage.clear("A");
  assert.equal(storage.load("A"), null);
  assert.equal(storage.load("B").tasks[0].ownerId, "member-b");
});

test("corrupt records, incompatible schemas, and invalid owner references are rejected", () => {
  const { storage, state, records } = demo();
  records.set(key("A"), "{");
  assert.throws(() => storage.load("A"));
  storage.save("A", state);
  const record = JSON.parse(records.get(key("A")));
  for (const bad of [
    { ...record, schemaVersion: 2 },
    { ...record, version: "B" },
    { ...record, tasks: [{ ...record.tasks[0], ownerId: "missing" }] },
    { ...record, members: [record.members[0], record.members[0]] }
  ]) {
    records.set(key("A"), JSON.stringify(bad));
    assert.throws(() => storage.load("A"), /Invalid saved FairLoad plan/);
  }
});

test("storage failures propagate for the board to display", () => {
  const { storage, state, localStorage } = demo();
  const denied = () => { throw new Error("Storage unavailable"); };
  localStorage.getItem = denied;
  localStorage.setItem = denied;
  localStorage.removeItem = denied;
  assert.throws(() => storage.load("A"), /Storage unavailable/);
  assert.throws(() => storage.save("A", state), /Storage unavailable/);
  assert.throws(() => storage.clear("B"), /Storage unavailable/);
});
