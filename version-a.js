/* FairLoad Version A — manual task assignment and workload dashboard.
 * This page is deliberately temporary: it does not write browser storage.
 * Future save/reload integration belongs to the shared team review.
 */
(function () {
  "use strict";

  const core = window.FairLoadCore;
  const summary = document.getElementById("workload-summary");
  const taskList = document.getElementById("task-list");
  const form = document.getElementById("add-task-form");
  const status = document.getElementById("action-status");
  const reset = document.getElementById("reset-demo");

  if (!core || !summary || !taskList || !form || !status || !reset) {
    throw new Error("The FairLoad Version A page is missing a required element or calculation helper.");
  }

  let state = core.createDemo();
  let nextTaskId = 5;

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = String(text);
    return el;
  }

  function hoursText(n) {
    return core.formatHours(n);
  }

  function say(message, isError) {
    status.textContent = message;
    status.classList.toggle("error", Boolean(isError));
  }

  function updateWorkloads() {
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
    const label = element("label", null, "Available hours");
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
      say(member.label + " now has " + hoursText(next) + " available for this demo project.");
    });

    foot.append(percent, capacityWrap);
    card.append(top, meter, foot);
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

    const estimate = element("input");
    estimate.type = "number";
    estimate.id = task.id + "-hours";
    estimate.min = "0.01";
    estimate.step = "0.01";
    estimate.max = "1000";
    estimate.required = true;
    estimate.value = String(task.estimatedHours);
    field(grid, "Estimated hours", estimate);
    estimate.addEventListener("change", function () {
      const next = core.validateHours(estimate.value);
      if (next === null) {
        estimate.value = String(task.estimatedHours);
        say("Enter estimated task hours greater than zero, with up to two decimal places.", true);
        return;
      }
      task.estimatedHours = next;
      estimate.value = String(next);
      updateWorkloads();
      say("Estimated hours updated. Remaining workloads have been recalculated.");
    });

    const owner = element("select");
    owner.id = task.id + "-owner";
    for (const member of state.members) {
      const option = element("option", null, member.label);
      option.value = member.id;
      owner.append(option);
    }
    owner.value = task.ownerId;
    field(grid, "Assigned to", owner);
    owner.addEventListener("change", function () {
      if (!core.canTransfer(task)) {
        owner.value = task.ownerId;
        say("Only unfinished tasks marked transferable can change owner.", true);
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
      say("Assigned “" + task.title + "” to " + newOwner.label + ". Review workloads above. Changes are not saved yet.");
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
      say(task.transferable
        ? "This unfinished task may be reassigned manually."
        : "This task is now protected from owner changes.");
    });

    const footer = element("div", "task-footer");
    const hint = element("p");
    function updateTaskStatus() {
      const completed = task.status === "completed";
      progress.textContent = completed ? "Completed" : "Unfinished";
      progress.classList.toggle("done", completed);
      owner.disabled = !core.canTransfer(task);
      hint.textContent = completed
        ? "Completed tasks are not counted as remaining work."
        : task.transferable
          ? "You may change this task's owner."
          : "Owner is locked while this task is nontransferable.";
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
      say("Task description updated.");
    });
    remove.addEventListener("click", function () {
      state.tasks = state.tasks.filter(function (item) { return item.id !== task.id; });
      renderTasks();
      document.getElementById("new-task-title").focus();
      say("Removed “" + task.title + "” from this temporary demo.");
    });
    footer.append(hint, remove);
    card.append(heading, grid, footer);
    return card;
  }

  function renderTasks() {
    taskList.replaceChildren(...state.tasks.map(buildTaskCard));
    if (state.tasks.length === 0) {
      taskList.append(element("p", "board-hint", "No tasks yet. Use the form below to add a sample task."));
    }
    updateWorkloads();
  }

  function render() {
    summary.replaceChildren(...state.members.map(buildMemberCard));
    renderTasks();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const title = document.getElementById("new-task-title").value.trim();
    const hours = core.validateHours(document.getElementById("new-task-hours").value);
    const owner = document.getElementById("new-task-owner").value;
    const transferable = document.getElementById("new-task-transferable").checked;
    if (!title || title.length > 100 || hours === null || !state.members.some(function (m) { return m.id === owner; })) {
      say("Check the new task: enter a description, valid positive hours, and a team member.", true);
      return;
    }
    state.tasks.push({
      id: "task-" + nextTaskId++,
      title: title,
      estimatedHours: hours,
      ownerId: owner,
      status: "unfinished",
      transferable: transferable
    });
    form.reset();
    renderTasks();
    document.getElementById("new-task-title").focus();
    say("Added “" + title + "”. Totals updated; this change is not saved after refresh.");
  });

  reset.addEventListener("click", function () {
    state = core.createDemo();
    nextTaskId = 5;
    form.reset();
    render();
    reset.focus();
    say("Example reset to 8h for Member A and 2h for Member B, with 8h available each.");
  });

  render();
})();
