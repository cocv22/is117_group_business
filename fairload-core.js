/* FairLoad: proposed shared calculations for a fictional student-team demo.
 * Reviewed together at integration before Version B adopts this interface.
 * No browser storage or automatic task reassignment is performed here.
 */
(function (global) {
  "use strict";

  function roundHours(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  }

  function validateHours(value) {
    if (value === null || value === undefined || String(value).trim() === "") return null;
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0 || n > 1000) return null;
    if (roundHours(n) !== n) return null; // At most two decimal places.
    return n;
  }

  function formatHours(value) {
    const n = roundHours(value);
    return (Number.isInteger(n) ? String(n) : String(n)) + "h";
  }

  function createDemo() {
    return {
      schemaVersion: 1,
      members: [
        { id: "member-a", label: "Member A", availableHours: 8 },
        { id: "member-b", label: "Member B", availableHours: 8 }
      ],
      tasks: [
        { id: "task-1", title: "Prepare project outline", estimatedHours: 3, ownerId: "member-a", status: "unfinished", transferable: true },
        { id: "task-2", title: "Build draft webpage", estimatedHours: 3, ownerId: "member-a", status: "unfinished", transferable: true },
        { id: "task-3", title: "Create sample notes", estimatedHours: 2, ownerId: "member-a", status: "unfinished", transferable: true },
        { id: "task-4", title: "Review research sources", estimatedHours: 2, ownerId: "member-b", status: "unfinished", transferable: true }
      ]
    };
  }

  function canTransfer(task) {
    return Boolean(task && task.status === "unfinished" && task.transferable === true);
  }

  function calculateWorkloads(state) {
    const members = Array.isArray(state && state.members) ? state.members : [];
    const tasks = Array.isArray(state && state.tasks) ? state.tasks : [];
    return members.map(function (member) {
      const hours = roundHours(tasks.reduce(function (total, task) {
        if (task.ownerId !== member.id || task.status !== "unfinished") return total;
        const n = validateHours(task.estimatedHours);
        return total + (n === null ? 0 : n);
      }, 0));
      const available = validateHours(member.availableHours);
      return {
        id: member.id,
        label: member.label,
        availableHours: available,
        assignedHours: hours,
        percent: available === null ? null : Math.round((hours / available) * 1000) / 10,
        isOverCapacity: available === null ? false : hours > available
      };
    });
  }

  global.FairLoadCore = Object.freeze({
    roundHours: roundHours,
    validateHours: validateHours,
    formatHours: formatHours,
    createDemo: createDemo,
    canTransfer: canTransfer,
    calculateWorkloads: calculateWorkloads
  });
})(window);
