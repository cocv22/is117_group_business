/* Shared workload board for manual Version A and guided Version B. */
(function () {
  "use strict";

  const core = window.FairLoadCore;
  const storage = window.FairLoadStorage;
  const version = document.body.dataset.demoVersion;
  const isGuided = version === "B";
  const summary = document.getElementById("workload-summary");
  const taskList = document.getElementById("task-list");
  const form = document.getElementById("add-task-form");
  const status = document.getElementById("action-status");
  const reset = document.getElementById("reset-demo");
  const save = document.getElementById("save-plan");
  const planStatus = document.getElementById("plan-status");
  const newTaskOwner = document.getElementById("new-task-owner");
  const newTaskDifficulty = document.getElementById("new-task-difficulty");
  const newTaskHours = document.getElementById("new-task-hours");
  const newTaskHoursValue = document.getElementById("new-task-hours-value");
  const newTaskHoursLimit = document.getElementById("new-task-hours-limit");
  const newTaskDifficultyValue = document.getElementById("new-task-difficulty-value");
  const taskHourSliders = new Map();

  if (!core || !storage || !summary || !taskList || !form || !status || !reset ||
      !save || !planStatus || !newTaskOwner || !newTaskHours || !newTaskHoursValue ||
      !newTaskHoursLimit || (newTaskDifficulty && !newTaskDifficultyValue) ||
      (isGuided && !window.FairLoadGuidance)) {
    throw new Error("The FairLoad page is missing a required element or helper.");
  }

  let state = createStarterPlan();
  let nextTaskId = 5;
  let guidance;

  try {
    const saved = storage.load(version);
    if (saved) {
      state = saved;
      sayPlan("Saved plan loaded from this browser.");
    }
  } catch {
    sayPlan("Could not load a saved plan. The starter example is shown.", true);
  }

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = String(text);
    return el;
  }

  function createStarterPlan() {
    const plan = core.createDemo();
    if (newTaskDifficulty) {
      const exampleRatings = { "task-1": 5, "task-2": 7, "task-3": 3, "task-4": 4 };
      for (const task of plan.tasks) {
        const rating = exampleRatings[task.id];
        if (validDifficulty(rating)) task.difficulty = rating;
      }
    }
    return plan;
  }

  function validDifficulty(rating) {
    return Number.isInteger(rating) && rating >= 1 && rating <= 10;
  }

  function difficultyText(value) {
    const n = Number(value);
    return validDifficulty(n) ? n + " / 10" : "Unrated";
  }

  function setDifficulty(task, value) {
    const rating = Number(value);
    if (validDifficulty(rating)) task.difficulty = rating;
    else delete task.difficulty;
  }

  function difficultyByOwner() {
    const totals = new Map(state.members.map(function (member) {
      return [member.id, { points: 0, unrated: 0 }];
    }));
    for (const task of state.tasks) {
      if (task.status !== "unfinished") continue;
      const total = totals.get(task.ownerId);
      if (validDifficulty(task.difficulty)) total.points += task.difficulty;
      else total.unrated++;
    }
    return totals;
  }

  function hoursText(n) {
    return core.formatHours(n);
  }

  function say(message, isError) {
    status.textContent = message;
    status.classList.toggle("error", Boolean(isError));
  }

  function sayPlan(message, isError) {
    if (planStatus.textContent !== message) planStatus.textContent = message;
    planStatus.classList.toggle("error", Boolean(isError));
  }

  function markChanged() {
    sayPlan("Unsaved changes. Select Save Plan to keep them in this browser.");
    if (guidance) guidance.invalidate();
  }

  function memberOptions(select) {
    select.replaceChildren(...state.members.map(function (member) {
      const option = element("option", null, member.label);
      option.value = member.id;
      return option;
    }));
  }

  function updateWorkloads() {
    const difficulty = newTaskDifficulty ? difficultyByOwner() : null;
    for (const item of core.calculateWorkloads(state)) {
      const card = document.getElementById("workload-" + item.id);
      const meter = card.querySelector(".board-meter");
      const fill = card.querySelector(".board-meter-fill");
      const percent = card.querySelector(".utilization");

      card.querySelector(".assigned").textContent = hoursText(item.assignedHours);
      meter.setAttribute("aria-label", item.label + ": " + (item.percent === null ? "capacity not set" : item.percent + "% of available hours assigned"));
      fill.style.width = (item.percent === null ? 0 : Math.max(0, Math.min(item.percent, 100))) + "%";
      fill.classList.toggle("over", item.isOverCapacity);
      percent.textContent = item.percent === null
        ? "Capacity missing"
        : item.percent + "% of available time" + (item.isOverCapacity ? " · Over capacity" : "");
      percent.classList.toggle("over", item.isOverCapacity);

      if (difficulty) {
        const { points, unrated } = difficulty.get(item.id);
        const label = points === 1 ? " difficulty point" : " difficulty points";
        card.querySelector(".board-difficulty").textContent = points + label +
          (unrated ? " · " + unrated + " unrated" : "");
      }
    }
  }

  function field(parent, text, control) {
    const wrapper = element("div", "task-field");
    const label = element("label", null, text);
    label.htmlFor = control.id;
    wrapper.append(label, control);
    parent.append(wrapper);
    return wrapper;
  }

  // Cap a new estimate at the selected member's availability. If an old saved task
  // already exceeds that availability, keep its current value visible and editable
  // instead of silently changing the stored plan.
  function capacityFor(ownerId) {
    const member = state.members.find(function (m) { return m.id === ownerId; });
    return member ? member.availableHours : 8;
  }

  function hourBounds(ownerId, existingHours) {
    const available = capacityFor(ownerId);
    const current = core.validateHours(existingHours) || available;
    const min = Math.min(0.25, available, current);
    const max = Math.max(min, available, current);
    const quarterAligned = Math.abs(Math.round((current - min) * 4) - (current - min) * 4) < 0.000001;
    return { min: min, max: max, step: min === 0.25 && quarterAligned ? 0.25 : 0.01 };
  }

  function sliderField(parent, text, id, config, formatter, limitText) {
    const slider = element("input", "task-slider");
    slider.type = "range";
    slider.id = id;
    slider.min = String(config.min);
    slider.max = String(config.max);
    slider.step = String(config.step);
    slider.value = String(config.value);
    const wrapper = field(parent, text, slider);
    wrapper.classList.add("task-field--slider");
    const meta = element("div", "slider-meta");
    const readout = element("output", "slider-value");
    readout.htmlFor = id;
    const limit = element("span", "slider-limit", limitText);
    meta.append(readout, limit);
    wrapper.append(meta);
    function refresh() {
      readout.textContent = formatter(slider.value);
      slider.setAttribute("aria-valuetext", readout.textContent);
    }
    slider.addEventListener("input", refresh);
    refresh();
    return { input: slider, readout: readout, limit: limit, refresh: refresh };
  }

  function updateNewTaskHourDisplay() {
    newTaskHoursValue.textContent = hoursText(Number(newTaskHours.value));
    newTaskHours.setAttribute("aria-valuetext", newTaskHoursValue.textContent);
  }

  function updateHourLimits() {
    for (const task of state.tasks) {
      const control = taskHourSliders.get(task.id);
      if (!control) continue;
      const bounds = hourBounds(task.ownerId, task.estimatedHours);
      control.input.min = String(bounds.min);
      control.input.max = String(bounds.max);
      control.input.step = String(bounds.step);
      control.input.value = String(task.estimatedHours);
      const available = capacityFor(task.ownerId);
      control.limit.textContent = "Available: " + hoursText(available) +
        (task.estimatedHours > available ? " · existing estimate exceeds capacity" : "");
      control.refresh();
    }

    const available = capacityFor(newTaskOwner.value);
    const bounds = hourBounds(newTaskOwner.value);
    newTaskHours.min = String(bounds.min);
    newTaskHours.max = String(available);
    newTaskHours.step = String(bounds.step);
    const candidate = Number(newTaskHours.value);
    if (candidate > available || candidate < bounds.min) {
      newTaskHours.value = String(Math.max(bounds.min, Math.min(available, candidate)));
    }
    newTaskHoursLimit.textContent = "Max " + hoursText(available) + " for this member";
    updateNewTaskHourDisplay();
  }

  function buildMemberCard(member) {
    const card = element("article", "board-member");
    card.id = "workload-" + member.id;
    const top = element("div", "board-member-top");
    const name = element("h3", null, member.label);
    const assigned = element("strong", "assigned");
    top.append(name, assigned);

    const meter = element("div", "board-meter");
    meter.setAttribute("role", "img");
    meter.append(element("span", "board-meter-fill"));

    const foot = element("div", "board-member-foot");
    const percent = element("span", "utilization");

    const capacityWrap = element("div", "board-capacity");
    const label = element("label", null, "Available hours for " + member.label);
    const hours = element("input");
    hours.type = "number";
    hours.id = "capacity-" + member.id;
    hours.min = "0.01";
    hours.max = "1000";
    hours.step = "0.01";
    hours.value = String(member.availableHours);
    label.htmlFor = hours.id;
    capacityWrap.append(label, hours);
    hours.addEventListener("change", function () {
      const next = core.validateHours(hours.value);
      if (next === null) {
        hours.value = String(member.availableHours);
        say("Enter available hours greater than zero, with up to two decimal places.", true);
        return;
      }
      member.availableHours = next;
      hours.value = String(next);
      updateWorkloads();
      updateHourLimits();
      markChanged();
      say(member.label + " now has " + hoursText(next) + " available for this demo project.");
    });

    foot.append(percent, capacityWrap);
    card.append(top, meter, foot);
    if (newTaskDifficulty) card.append(element("p", "board-difficulty"));
    return card;
  }

  function buildTaskCard(task, index) {
    const card = element("article", "task-card");
    const heading = element("div", "task-heading");
    const number = element("span", "task-number", "Task " + (index + 1));
    const progress = element("span", "task-progress");
    heading.append(number, progress);

    const grid = element("div", "task-grid");
    const title = element("input");
    title.type = "text";
    title.id = task.id + "-title";
    title.value = task.title;
    title.maxLength = 100;
    title.required = true;
    const nameWrap = field(grid, "Task description", title);
    nameWrap.classList.add("task-field--wide");

    const bounds = hourBounds(task.ownerId, task.estimatedHours);
    const estimateControl = sliderField(grid, "Estimated hours", task.id + "-hours", {
      min: bounds.min, max: bounds.max, step: bounds.step, value: task.estimatedHours
    }, function (value) { return hoursText(Number(value)); },
    "Available: " + hoursText(capacityFor(task.ownerId)));
    const estimate = estimateControl.input;
    taskHourSliders.set(task.id, estimateControl);
    estimate.addEventListener("input", function () {
      const next = core.validateHours(estimate.value);
      if (next === null) return;
      task.estimatedHours = next;
      updateWorkloads();
      markChanged();
    });
    estimate.addEventListener("change", function () {
      say("Estimated hours updated. Remaining workloads have been recalculated.");
    });

    if (newTaskDifficulty) {
      const difficultyControl = sliderField(grid, "Difficulty (0 = unrated, 1–10)",
        task.id + "-difficulty", { min: 0, max: 10, step: 1,
          value: validDifficulty(task.difficulty) ? task.difficulty : 0 },
        difficultyText, "10 = hardest");
      const difficulty = difficultyControl.input;
      difficulty.setAttribute("aria-describedby", "difficulty-scale");
      difficulty.addEventListener("input", function () {
        setDifficulty(task, difficulty.value);
        updateWorkloads();
        markChanged();
      });
      difficulty.addEventListener("change", function () {
        say("Task difficulty updated. Compare difficulty points in the workload summary.");
      });
    }

    const owner = element("select");
    owner.id = task.id + "-owner";
    memberOptions(owner);
    owner.value = task.ownerId;
    field(grid, "Assigned to", owner);
    owner.addEventListener("change", function () {
      if (isGuided || !core.canTransfer(task)) {
        owner.value = task.ownerId;
        say(isGuided ? "Approve a suggestion to change the owner." :
          "Only unfinished tasks marked transferable can change owner.", true);
        return;
      }
      const newOwner = state.members.find(function (m) { return m.id === owner.value; });
      if (!newOwner) {
        owner.value = task.ownerId;
        say("Choose a valid team member.", true);
        return;
      }
      task.ownerId = newOwner.id;
      updateWorkloads();
      updateHourLimits();
      markChanged();
      say("Assigned “" + task.title + "” to " + newOwner.label + ". Review the updated workloads.");
    });

    const progressSelect = element("select");
    progressSelect.id = task.id + "-status";
    for (const item of [
      { value: "unfinished", label: "Unfinished" },
      { value: "completed", label: "Completed" }
    ]) {
      const option = element("option", null, item.label);
      option.value = item.value;
      progressSelect.append(option);
    }
    progressSelect.value = task.status;
    field(grid, "Task status", progressSelect);
    progressSelect.addEventListener("change", function () {
      task.status = progressSelect.value;
      updateTaskStatus();
      updateWorkloads();
      markChanged();
      say(task.status === "completed"
        ? "Completed work no longer counts toward unfinished workload."
        : "The task is unfinished again and counts toward the owner's workload.");
    });

    const toggle = element("input");
    toggle.type = "checkbox";
    toggle.id = task.id + "-transferable";
    toggle.checked = task.transferable;
    const checkWrap = element("div", "task-field task-field--checkbox");
    const checkLabel = element("label", null, "Can be reassigned");
    checkLabel.htmlFor = toggle.id;
    checkLabel.prepend(toggle);
    checkWrap.append(checkLabel);
    grid.append(checkWrap);
    toggle.addEventListener("change", function () {
      task.transferable = toggle.checked;
      updateTaskStatus();
      markChanged();
      say(task.transferable
        ? "This task can be reassigned while it is unfinished."
        : "This task is now protected from owner changes.");
    });

    const footer = element("div", "task-footer");
    const hint = element("p");
    function updateTaskStatus() {
      const completed = task.status === "completed";
      progress.textContent = completed ? "Completed" : "Unfinished";
      progress.classList.toggle("done", completed);
      owner.disabled = isGuided || !core.canTransfer(task);
      if (completed) {
        hint.textContent = "Completed tasks are not counted as remaining work.";
      } else if (!task.transferable) {
        hint.textContent = "Owner is locked while this task is nontransferable.";
      } else {
        hint.textContent = isGuided ? "Review a suggestion to change this task’s owner." :
          "You may change this task's owner.";
      }
    }
    updateTaskStatus();

    const remove = element("button", "task-remove", "Remove task");
    remove.type = "button";
    remove.setAttribute("aria-label", "Remove " + task.title);
    title.addEventListener("change", function () {
      const text = title.value.trim();
      if (!text) {
        title.value = task.title;
        say("A task needs a short description. The original name was kept.", true);
        return;
      }
      task.title = text.slice(0, 100);
      title.value = task.title;
      remove.setAttribute("aria-label", "Remove " + task.title);
      markChanged();
      say("Task description updated.");
    });
    remove.addEventListener("click", function () {
      state.tasks = state.tasks.filter(function (item) { return item.id !== task.id; });
      renderTasks();
      // Version B hides the task form; focus its visible button instead.
      // Version A keeps focus on the always-visible add-task field.
      document.getElementById(isGuided ? "add-task-box" : "new-task-title").focus();
      markChanged();
      say("Removed “" + task.title + "” from the demo.");
    });
    footer.append(hint, remove);
    card.append(heading, grid, footer);
    return card;
  }

  function renderTasks() {
    taskHourSliders.clear();
    taskList.replaceChildren(...state.tasks.map(buildTaskCard));
    if (state.tasks.length === 0) {
      taskList.append(element("p", "board-hint", "No tasks yet. Use the form below to add a sample task."));
    }
    updateWorkloads();
    updateHourLimits();
  }

  function render() {
    summary.replaceChildren(...state.members.map(buildMemberCard));
    memberOptions(newTaskOwner);
    renderTasks();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const title = document.getElementById("new-task-title").value.trim();
    const hours = core.validateHours(document.getElementById("new-task-hours").value);
    const owner = newTaskOwner.value;
    const transferable = document.getElementById("new-task-transferable").checked;
    if (!title || title.length > 100 || hours === null || !state.members.some(function (m) { return m.id === owner; })) {
      say("Check the new task: enter a description, valid positive hours, and a team member.", true);
      return;
    }
    while (state.tasks.some(function (task) { return task.id === "task-" + nextTaskId; })) {
      nextTaskId++;
    }
    const task = {
      id: "task-" + nextTaskId++,
      title: title,
      estimatedHours: hours,
      ownerId: owner,
      status: "unfinished",
      transferable: transferable
    };
    if (newTaskDifficulty) setDifficulty(task, newTaskDifficulty.value);
    state.tasks.push(task);
    form.reset();
    renderTasks();
    document.getElementById("new-task-title").focus();
    markChanged();
    say("Added “" + title + "”. The workload totals have updated.");
  });

  save.addEventListener("click", function () {
    try {
      storage.save(version, state);
      sayPlan("Plan saved in this browser. Reload this page to see it again.");
    } catch {
      sayPlan("Could not save this plan. Your changes are still on this page.", true);
    }
  });

  reset.addEventListener("click", function () {
    try {
      storage.clear(version);
    } catch {
      say("Could not clear the saved plan. Your board was kept as it is.", true);
      sayPlan("Could not clear the saved plan. Your board was kept as it is.", true);
      return;
    }
    state = createStarterPlan();
    nextTaskId = 5;
    form.reset();
    render();
    reset.focus();
    if (guidance) guidance.reset();
    sayPlan("Saved plan cleared. The starter example is shown.");
    say("Example reset to 8h for Member A and 2h for Member B, with 8h available each.");
  });

  if (isGuided) {
    guidance = window.FairLoadGuidance.connect(function () { return state; }, function (move) {
      move.task.ownerId = move.to.id;
      document.getElementById(move.task.id + "-owner").value = move.to.id;
      updateWorkloads();
      updateHourLimits();
      markChanged();
    });
  }

  newTaskOwner.addEventListener("change", updateHourLimits);
  newTaskHours.addEventListener("input", updateNewTaskHourDisplay);
  if (newTaskDifficulty) {
    function updateNewDifficultyDisplay() {
      newTaskDifficultyValue.textContent = difficultyText(newTaskDifficulty.value);
      newTaskDifficulty.setAttribute("aria-valuetext", newTaskDifficultyValue.textContent);
    }
    newTaskDifficulty.addEventListener("input", updateNewDifficultyDisplay);
    updateNewDifficultyDisplay();
  }
  render();
})();
