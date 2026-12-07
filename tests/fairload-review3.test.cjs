/* Run with node --test tests/*.test.cjs. */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const key = (version) => "fairload-demo-plan-v1-" + version;

function demo(versionBPage = false) {
  const records = new Map();
  const localStorage = {
    getItem(name) { return records.get(name) ?? null; },
    setItem(name, value) { records.set(name, value); },
    removeItem(name) { records.delete(name); }
  };
  const elements = new Map();
  function makeElement(tag) {
    const classNames = new Set();
    return {
      tag,
      classList: {
        add(name) { classNames.add(name); },
        remove(name) { classNames.delete(name); },
        contains(name) { return classNames.has(name); }
      },
      textContent: "",
      hidden: false,
      selectedIndex: 0,
      children: [],
      attributes: Object.create(null),
      listeners: Object.create(null),
      addEventListener(type, callback) { this.listeners[type] = callback; },
      setAttribute(name, value) { this.attributes[name] = value; },
      replaceChildren(...children) {
        this.children = children;
        this.selectedIndex = children.length ? 0 : -1;
      },
      focus() { this.focused = true; },
      fire(type) { if (this.listeners[type]) this.listeners[type]({ target: this }); }
    };
  }
  const document = {
    body: versionBPage ? { dataset: { demoVersion: "B" } } : undefined,
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, makeElement("existing"));
      return elements.get(id);
    },
    createElement(tag) { return makeElement(tag); }
  };
  const context = { window: { localStorage, document }, document };
  for (const filename of ["fairload-core.js", "fairload-storage.js", "version-b.js"]) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", filename), "utf8"), context, { filename });
  }
  const { FairLoadCore: core, FairLoadStorage: storage, FairLoadGuidance: guidance } = context.window;
  return { core, storage, guidance, records, localStorage, elements, state: core.createDemo() };
}

test("a fresh Version B example matches the shared starter and approves the 3h move to 5h/5h", () => {
  const { core, guidance, elements, state } = demo(true);
  assert.deepEqual(Array.from(state.tasks, task => task.id), ["task-1", "task-2", "task-3", "task-4"]);
  assert.equal(state.tasks[0].estimatedHours, 3);
  assert.equal(state.tasks[0].ownerId, "member-a");
  const before = guidance.findMoves(state)[0];
  assert.equal(before.task.id, "task-1");
  assert.equal(before.to.id, "member-b");
  assert.equal(before.fromHours, 5);
  assert.equal(before.toHours, 5);
  assert.deepEqual(Array.from(state.tasks, task => task.ownerId), ["member-a", "member-a", "member-a", "member-b"]);
  const applied = [];
  guidance.connect(() => state, move => {
    move.task.ownerId = move.to.id;
    applied.push(move.task.id);
  });
  elements.get("suggest-move").fire("click");
  assert.equal(elements.get("move-preview-task").textContent, "Prepare project outline (3h)");
  assert.match(elements.get("move-from-after").textContent, /5h assigned/);
  assert.match(elements.get("move-to-after").textContent, /5h assigned/);
  assert.deepEqual(Array.from(state.tasks, task => task.ownerId), ["member-a", "member-a", "member-a", "member-b"]);
  elements.get("approve-move").fire("click");
  assert.deepEqual(applied, ["task-1"]);
  const after = core.calculateWorkloads(state);
  assert.deepEqual(Array.from(after, load => load.assignedHours), [5, 5]);
  assert.deepEqual(Array.from(after, load => load.percent), [62.5, 62.5]);
});

test("the Add task box button opens and closes the optional blank task form", () => {
  const { guidance, elements, state } = demo(true);
  guidance.connect(() => state, () => {});
  const button = elements.get("add-task-box");
  const section = elements.get("add-task-section");
  section.hidden = true;
  button.fire("click");
  assert.equal(section.hidden, false);
  assert.equal(button.attributes["aria-expanded"], "true");
  assert.equal(elements.get("new-task-title").focused, true);
  elements.get("reset-demo").fire("click");
  assert.equal(section.hidden, true);
  assert.equal(button.attributes["aria-expanded"], "false");
});

test("a failed Version B reset keeps the error and optional form visible", () => {
  const { guidance, elements, state } = demo(true);
  guidance.connect(() => state, () => {});
  const button = elements.get("add-task-box");
  const section = elements.get("add-task-section");
  const reset = elements.get("reset-demo");
  const status = elements.get("action-status");

  section.hidden = true;
  button.fire("click");
  status.textContent = "Could not clear the saved plan. Your board was kept as it is.";
  status.classList.add("error");
  reset.fire("click");
  assert.equal(section.hidden, false);
  assert.equal(button.attributes["aria-expanded"], "true");
  assert.match(status.textContent, /Could not clear the saved plan/);

  // Shared reset handler clears the error class on success before B's callback.
  status.classList.remove("error");
  status.textContent = "Example reset to 8h for Member A and 2h for Member B, with 8h available each.";
  reset.fire("click");
  assert.equal(section.hidden, true);
  assert.equal(button.attributes["aria-expanded"], "false");
  assert.match(status.textContent, /Example reset to 8h/);
});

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

test("the guided preview explains before and after values without changing ownership, and reject keeps owners", () => {
  const { guidance, elements, state } = demo();
  const beforeOwners = Array.from(state.tasks, task => task.ownerId);
  const applied = [];
  guidance.connect(() => state, move => {
    move.task.ownerId = move.to.id;
    applied.push(move.task.id);
  });

  elements.get("suggest-move").fire("click");
  assert.equal(elements.get("move-preview").hidden, false);
  assert.equal(elements.get("move-preview-task").textContent, "Prepare project outline (3h)");
  assert.equal(elements.get("move-from-before").textContent, "8h assigned / 8h available (100% of available time)");
  assert.equal(elements.get("move-from-after").textContent, "5h assigned / 8h available (62.5% of available time)");
  assert.equal(elements.get("move-to-before").textContent, "2h assigned / 8h available (25% of available time)");
  assert.equal(elements.get("move-to-after").textContent, "5h assigned / 8h available (62.5% of available time)");
  assert.match(elements.get("suggestion-status").textContent, /nothing changes until you approve/i);
  assert.deepEqual(Array.from(state.tasks, task => task.ownerId), beforeOwners);

  elements.get("move-options").selectedIndex = 2;
  elements.get("move-options").fire("change");
  assert.equal(elements.get("move-preview-task").textContent, "Create sample notes (2h)");
  assert.deepEqual(Array.from(state.tasks, task => task.ownerId), beforeOwners);

  elements.get("reject-move").fire("click");
  assert.equal(elements.get("move-preview").hidden, true);
  assert.match(elements.get("suggestion-status").textContent, /assignments are unchanged/i);
  assert.deepEqual(Array.from(state.tasks, task => task.ownerId), beforeOwners);
  assert.deepEqual(applied, []);
});

test("only approving the selected suggestion applies its owner change", () => {
  const { guidance, elements, state } = demo();
  const applied = [];
  guidance.connect(() => state, move => {
    move.task.ownerId = move.to.id;
    applied.push(move.task.id);
  });

  elements.get("suggest-move").fire("click");
  assert.equal(state.tasks[0].ownerId, "member-a");
  elements.get("approve-move").fire("click");

  assert.deepEqual(applied, ["task-1"]);
  assert.equal(state.tasks[0].ownerId, "member-b");
  const totals = guidance.findMoves(state);
  assert.equal(elements.get("move-preview").hidden, true);
  assert.match(elements.get("suggestion-status").textContent, /^Approved:/);
  assert.equal(totals.length, 0);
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

test("Version B save and reload preserve an approved plan without touching Version A", () => {
  const { storage, core, state, records } = demo(true);
  const versionAStarter = core.createDemo();
  state.tasks[0].ownerId = "member-b";
  storage.save("B", state);

  // Loading is the same deserialization path used when the page starts again.
  const reloaded = storage.load("B");
  assert.deepEqual(Array.from(core.calculateWorkloads(reloaded), load => load.assignedHours), [5, 5]);
  assert.deepEqual(Array.from(core.calculateWorkloads(versionAStarter), load => load.assignedHours), [8, 2]);
  assert.equal(records.has(key("A")), false);
  assert.equal(records.has(key("B")), true);

  storage.clear("B");
  assert.equal(storage.load("B"), null);
  assert.deepEqual(Array.from(core.calculateWorkloads(core.createDemo()), load => load.assignedHours), [8, 2]);
});

test("Version B keeps native keyboard controls and a single-column narrow preview", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "version-b.html"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "version-b.css"), "utf8");
  assert.match(html, /<button[^>]+id="suggest-move"/);
  assert.match(html, /<select id="move-options"/);
  assert.match(html, /<button[^>]+id="approve-move"/);
  assert.match(html, /<button[^>]+id="reject-move"/);
  assert.match(html, /id="add-task-box"[^>]+aria-expanded="false"[^>]+aria-controls="add-task-section"/);
  assert.match(html, /id="new-task-hours" type="range"[^>]+min="0\.25"[^>]+max="8"[^>]+step="0\.25"/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*?\.move-preview-grid\s*\{\s*grid-template-columns:\s*1fr;/);
});

test("task deletion focuses a visible control for both layouts", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "version-a.js"), "utf8");
  const htmlA = fs.readFileSync(path.join(__dirname, "..", "version-a.html"), "utf8");
  const htmlB = fs.readFileSync(path.join(__dirname, "..", "version-b.html"), "utf8");
  const start = source.indexOf('remove.addEventListener("click"');
  const end = source.indexOf('    });', start);
  assert.ok(start !== -1 && end > start, "task-removal handler exists");
  const removalHandler = source.slice(start, end);
  assert.match(removalHandler, /document\.getElementById\(isGuided \? "add-task-box" : "new-task-title"\)\.focus\(\)/);
  assert.match(htmlA, /<input id="new-task-title"/);
  assert.match(htmlB, /<button[^>]+id="add-task-box"[^>]*>/);
  assert.match(htmlB, /<section[^>]+id="add-task-section"[^>]+hidden/);
});
