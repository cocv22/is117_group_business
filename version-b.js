/* Version B proposes a move and waits for an explicit approval. */
(function (global) {
  "use strict";

  const core = global.FairLoadCore;

  // Version B starts with the same first sample task, while keeping additional
  // sample tasks optional. Saved plans still load through the shared storage.
  if (global.document && global.document.body && global.document.body.dataset.demoVersion === "B") {
    global.FairLoadCore = Object.freeze(Object.assign({}, core, {
      createDemo: function () {
        const state = core.createDemo();
        state.tasks = state.tasks.slice(0, 1);
        return state;
      }
    }));
  }

  function findMoves(state) {
    const loads = core.calculateWorkloads(state);
    const byMember = new Map(loads.map(function (load) { return [load.id, load]; }));
    const moves = [];

    for (const task of state.tasks) {
      if (!core.canTransfer(task)) continue;
      const from = byMember.get(task.ownerId);
      if (!from || from.availableHours === null) continue;
      for (const to of loads) {
        if (to.id === from.id || to.availableHours === null) continue;
        const fromBefore = from.assignedHours / from.availableHours;
        const toBefore = to.assignedHours / to.availableHours;
        const fromHours = core.roundHours(from.assignedHours - task.estimatedHours);
        const toHours = core.roundHours(to.assignedHours + task.estimatedHours);
        const fromAfter = fromHours / from.availableHours;
        const toAfter = toHours / to.availableHours;
        const improvement = fromBefore - toBefore - Math.abs(fromAfter - toAfter);
        if (toAfter <= 1 && improvement > 1e-12) {
          moves.push({ task: task, from: from, to: to, fromHours: fromHours, toHours: toHours, improvement: improvement });
        }
      }
    }

    // The stable sort keeps sample task and member order when improvements tie.
    return moves.sort(function (a, b) { return b.improvement - a.improvement; });
  }

  function connect(getState, applyMove) {
    const suggest = document.getElementById("suggest-move");
    const review = document.getElementById("move-review");
    const detail = document.getElementById("suggestion-status");
    const alternatives = document.getElementById("move-options");
    const approve = document.getElementById("approve-move");
    const reject = document.getElementById("reject-move");
    const previewPanel = document.getElementById("move-preview");
    const previewTask = document.getElementById("move-preview-task");
    const fromLabel = document.getElementById("move-from-label");
    const fromBefore = document.getElementById("move-from-before");
    const fromAfter = document.getElementById("move-from-after");
    const toLabel = document.getElementById("move-to-label");
    const toBefore = document.getElementById("move-to-before");
    const toAfter = document.getElementById("move-to-after");
    const addTaskButton = document.getElementById("add-task-box");
    const addTaskSection = document.getElementById("add-task-section");
    const addTaskTitle = document.getElementById("new-task-title");
    const reset = document.getElementById("reset-demo");
    const actionStatus = document.getElementById("action-status");
    let moves = [];

    addTaskButton.addEventListener("click", function () {
      const opening = addTaskSection.hidden;
      addTaskSection.hidden = !opening;
      addTaskButton.setAttribute("aria-expanded", String(opening));
      if (opening) addTaskTitle.focus();
    });

    // The shared reset handler runs first; replace its A-style totals message.
    reset.addEventListener("click", function () {
      addTaskSection.hidden = true;
      addTaskButton.setAttribute("aria-expanded", "false");
      actionStatus.textContent = "Example reset to 3h for Member A and 0h for Member B, with 8h available each.";
    });

    function description(move) {
      return move.task.title + " (" + core.formatHours(move.task.estimatedHours) + ") to " + move.to.label;
    }

    function preview() {
      const move = moves[alternatives.selectedIndex];
      if (!move) {
        previewPanel.hidden = true;
        return;
      }
      function workload(hours, available) {
        const percent = Math.round((hours / available) * 1000) / 10;
        return core.formatHours(hours) + " assigned / " + core.formatHours(available) +
          " available (" + percent + "% of available time)";
      }
      previewTask.textContent = move.task.title + " (" + core.formatHours(move.task.estimatedHours) + ")";
      fromLabel.textContent = move.from.label;
      fromBefore.textContent = workload(move.from.assignedHours, move.from.availableHours);
      fromAfter.textContent = workload(move.fromHours, move.from.availableHours);
      toLabel.textContent = move.to.label;
      toBefore.textContent = workload(move.to.assignedHours, move.to.availableHours);
      toAfter.textContent = workload(move.toHours, move.to.availableHours);
      previewPanel.hidden = false;
      detail.textContent = "Proposed: move " + description(move) +
        ". Review the before and after workloads below; nothing changes until you approve the move.";
    }

    function close(message) {
      moves = [];
      review.hidden = true;
      previewPanel.hidden = true;
      detail.textContent = message;
    }

    suggest.addEventListener("click", function () {
      moves = findMoves(getState());
      if (moves.length === 0) {
        close("No suitable move found. Review task estimates, transferability and availability.");
        return;
      }
      alternatives.replaceChildren(...moves.map(function (move) {
        const option = document.createElement("option");
        option.textContent = description(move);
        return option;
      }));
      review.hidden = false;
      preview();
    });

    alternatives.addEventListener("change", preview);

    approve.addEventListener("click", function () {
      const selected = moves[alternatives.selectedIndex];
      if (!selected) return;
      const move = findMoves(getState()).find(function (option) {
        return option.task.id === selected.task.id && option.to.id === selected.to.id;
      });
      if (!move) {
        close("This proposal has expired. Request a new suggestion.");
      } else {
        close("Approved: moved " + description(move) + ". Select Save Plan to keep the change.");
        applyMove(move);
      }
      suggest.focus();
    });

    reject.addEventListener("click", function () {
      close("Suggestion rejected. Task assignments are unchanged.");
      suggest.focus();
    });

    return {
      invalidate: function () {
        if (moves.length) close("The board changed. Request a new suggestion to review the current workload.");
      },
      reset: function () {
        close("Select Suggest One Move to review a proposed transfer.");
      }
    };
  }

  global.FairLoadGuidance = Object.freeze({ findMoves: findMoves, connect: connect });
})(window);
