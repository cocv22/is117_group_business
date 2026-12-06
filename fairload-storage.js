/* Shared local storage for the two fictional FairLoad demos. */
(function (global) {
  "use strict";

  const core = global.FairLoadCore;

  function keyFor(version) {
    if (version !== "A" && version !== "B") throw new Error("Unknown FairLoad demo version.");
    return "fairload-demo-plan-v1-" + version;
  }

  function validText(value, maxLength) {
    return typeof value === "string" && value.trim() !== "" && value.length <= maxLength;
  }

  function validHours(value) {
    return typeof value === "number" && core.validateHours(value) !== null;
  }

  function validId(value) {
    return typeof value === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
  }

  function validPlan(plan, version) {
    if (!plan || plan.version !== version || plan.schemaVersion !== 1 ||
        typeof plan.savedAt !== "string" || !Number.isFinite(Date.parse(plan.savedAt)) ||
        !Array.isArray(plan.members) || plan.members.length === 0 || !Array.isArray(plan.tasks)) {
      return false;
    }

    const memberIds = new Set();
    for (const member of plan.members) {
      if (!member || !validId(member.id) || memberIds.has(member.id) ||
          !validText(member.label, 100) || !validHours(member.availableHours)) return false;
      memberIds.add(member.id);
    }

    const taskIds = new Set();
    for (const task of plan.tasks) {
      if (!task || !validId(task.id) || taskIds.has(task.id) ||
          !validText(task.title, 100) || !validHours(task.estimatedHours) ||
          !memberIds.has(task.ownerId) || typeof task.transferable !== "boolean" ||
          (task.status !== "unfinished" && task.status !== "completed")) return false;
      taskIds.add(task.id);
    }
    return true;
  }

  function load(version) {
    const raw = global.localStorage.getItem(keyFor(version));
    if (raw === null) return null;
    const plan = JSON.parse(raw);
    if (!validPlan(plan, version)) throw new Error("Invalid saved FairLoad plan.");
    return { schemaVersion: plan.schemaVersion, members: plan.members, tasks: plan.tasks };
  }

  function save(version, state) {
    const plan = {
      version: version,
      schemaVersion: state.schemaVersion,
      members: state.members,
      tasks: state.tasks,
      savedAt: new Date().toISOString()
    };
    if (!validPlan(plan, version)) throw new Error("Invalid FairLoad plan.");
    global.localStorage.setItem(keyFor(version), JSON.stringify(plan));
  }

  function clear(version) {
    global.localStorage.removeItem(keyFor(version));
  }

  global.FairLoadStorage = Object.freeze({ load: load, save: save, clear: clear });
})(window);
