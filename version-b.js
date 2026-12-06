/* Version B proposes a move and waits for an explicit approval. */
(function (global) {
  "use strict";

  const core = global.FairLoadCore;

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
    let moves = [];

    function description(move) {
      return move.task.title + " (" + core.formatHours(move.task.estimatedHours) + ") to " + move.to.label;
    }

    function preview() {
      const move = moves[alternatives.selectedIndex];
      detail.textContent = "Proposed: move " + description(move) + ". " +
        move.from.label + " goes from " + core.formatHours(move.from.assignedHours) + " to " +
        core.formatHours(move.fromHours) + "; " + move.to.label + " goes from " +
        core.formatHours(move.to.assignedHours) + " to " + core.formatHours(move.toHours) + ".";
    }

    function close(message) {
      moves = [];
      review.hidden = true;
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
