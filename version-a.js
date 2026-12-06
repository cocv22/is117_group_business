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

  function focusAfterRender(key) {
    const nodes = document.querySelectorAll("[data-focus-key]");
    for (const node of nodes) {
      if (node.dataset.focusKey === key) {
        node.focus();
        return;
      }
    }
  }

  function refresh(key) {
    render();
    if (key) focusAfterRender(key);
  }

  function field(parent, text, control) {
    const wrapper = element("div", "task-field");
    const label = element("label", null, text);
    label.htmlFor = control.id;
    wrapper.append(label, control);
    parent.append(wrapper);
    return wrapper;
  }

  function buildMemberCard(item) {
    const card = element("article", "board-member");
    const top = element("div", "board-member-top");
    const name = element("h3", null, item.label);
    const assigned = element("strong", "assigned", hoursText(item.assignedHours));
    top.append(name, assigned);

    const meter = element("div", "board-meter");
    meter.setAttribute("role", "img");
    meter.setAttribute("aria-label", item.label + ": " + (item.percent === null ? "capacity not set" : item.percent + "% of available hours assigned"));
    const fill = element("span", "board-meter-fill" + (item.isOverCapacity ? " over" : ""));
    fill.style.width = (item.percent === null ? 0 : Math.max(0, Math.min(item.percent, 100))) + "%";
    meter.append(fill);

    const foot = element("div", "board-member-foot");
    const percent = element("span", "utilization" + (item.isOverCapacity ? " over" : ""));
    percent.textContent = item.percent === null
      ? "Capacity missing"
      : item.percent + "% of available time" + (item.isOverCapacity ? " · Over capacity" : "");

    const capacityWrap = element("div", "board-capacity");
    const label = element("label", null, "Available hours");
    const hours = element("input");
    hours.type = "number";
    hours.id = "capacity-" + item.id;
    hours.min = "0.01";
    hours.max = "1000";
    hours.step = "0.01";
    hours.value = String(item.availableHours);
    hours.dataset.focusKey = "capacity-" + item.id;
    label.htmlFor = hours.id;
    capacityWrap.append(label, hours);
    hours.addEventListener("change", function () {
      const next = core.validateHours(hours.value);
      if (next === null) {
        refresh("capacity-" + item.id);
        say("Enter available hours greater than zero, with up to two decimal places.", true);
        return;
      }
      const member = state.members.find(function (m) { return m.id === item.id; });
      member.availableHours = next;
      refresh("capacity-" + item.id);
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
    const progress = element("span", "task-progress" + (task.status === "completed" ? " done" : ""), task.status === "completed" ? "Completed" : "Unfinished");
    heading.append(number, progress);

    const grid = element("div", "task-grid");
    const title = element("input");
    title.type = "text";
    title.id = task.id + "-title";
    title.value = task.title;
    title.maxLength = 100;
    title.required = true;
    title.dataset.focusKey = title.id;
    const nameWrap = field(grid, "Task description", title);
    nameWrap.classList.add("task-field--wide");
    title.addEventListener("change", function () {
      const text = title.value.trim();
      if (!text) {
        refresh(title.id);
        say("A task needs a short description. The original name was kept.", true);
        return;
      }
      task.title = text.slice(0, 100);
      refresh(title.id);
      say("Task description updated.");
    });

    const estimate = element("input");
    estimate.type = "number";
    estimate.id = task.id + "-hours";
    estimate.min = "0.01";
    estimate.step = "0.01";
    estimate.max = "1000";
    estimate.required = true;
    estimate.value = String(task.estimatedHours);
    estimate.dataset.focusKey = estimate.id;
    field(grid, "Estimated hours", estimate);
    estimate.addEventListener("change", function () {
      const next = core.validateHours(estimate.value);
      if (next === null) {
        refresh(estimate.id);
        say("Enter estimated task hours greater than zero, with up to two decimal places.", true);
        return;
      }
      task.estimatedHours = next;
      refresh(estimate.id);
      say("Estimated hours updated. Remaining workloads have been recalculated.");
    });

    const owner = element("select");
    owner.id = task.id + "-owner";
    owner.dataset.focusKey = owner.id;
    for (const member of state.members) {
      const option = element("option", null, member.label);
      option.value = member.id;
      owner.append(option);
    }
    owner.value = task.ownerId;
    owner.disabled = !core.canTransfer(task);
    field(grid, "Assigned to", owner);
    owner.addEventListener("change", function () {
      if (!core.canTransfer(task)) {
        refresh(owner.id);
        say("Only unfinished tasks marked transferable can change owner.", true);
        return;
      }
      if (!state.members.some(function (m) { return m.id === owner.value; })) {
        refresh(owner.id);
        say("Choose a valid team member.", true);
        return;
      }
      task.ownerId = owner.value;
      const newOwner = state.members.find(function (m) { return m.id === owner.value; });
      refresh(owner.id);
      say("Assigned “" + task.title + "” to " + newOwner.label + ". Review workloads above. Changes are not saved yet.");
    });

    const progressSelect = element("select");
    progressSelect.id = task.id + "-status";
    progressSelect.dataset.focusKey = progressSelect.id;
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
      refresh(progressSelect.id);
      say(task.status === "completed"
        ? "Completed work no longer counts toward unfinished workload."
        : "The task is unfinished again and counts toward the owner's workload.");
    });

    const toggle = element("input");
    toggle.type = "checkbox";
    toggle.id = task.id + "-transferable";
    toggle.checked = task.transferable;
    toggle.dataset.focusKey = toggle.id;
    const checkWrap = element("div", "task-field task-field--checkbox");
    const checkLabel = element("label", null, "Can be reassigned");
    checkLabel.htmlFor = toggle.id;
    checkLabel.prepend(toggle);
    checkWrap.append(checkLabel);
    grid.append(checkWrap);
    toggle.addEventListener("change", function () {
      task.transferable = toggle.checked;
      refresh(toggle.id);
      say(task.transferable
        ? "This unfinished task may be reassigned manually."
        : "This task is now protected from owner changes.");
    });

    const footer = element("div", "task-footer");
    const hint = element("p", null, task.status === "completed"
      ? "Completed tasks are not counted as remaining work."
      : task.transferable
        ? "You may change this task's owner."
        : "Owner is locked while this task is nontransferable.");
    const remove = element("button", "task-remove", "Remove task");
    remove.type = "button";
    remove.setAttribute("aria-label", "Remove " + task.title);
    remove.addEventListener("click", function () {
      state.tasks = state.tasks.filter(function (item) { return item.id !== task.id; });
      refresh();
      document.getElementById("new-task-title").focus();
      say("Removed “" + task.title + "” from this temporary demo.");
    });
    footer.append(hint, remove);
    card.append(heading, grid, footer);
    return card;
  }

  function render() {
    const workloads = core.calculateWorkloads(state);
    summary.replaceChildren(...workloads.map(buildMemberCard));
    taskList.replaceChildren(...state.tasks.map(buildTaskCard));
    if (state.tasks.length === 0) {
      taskList.append(element("p", "board-hint", "No tasks yet. Use the form below to add a sample task."));
    }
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
    refresh();
    document.getElementById("new-task-title").focus();
    say("Added “" + title + "”. Totals updated; this change is not saved after refresh.");
  });

  reset.addEventListener("click", function () {
    state = core.createDemo();
    nextTaskId = 5;
    form.reset();
    refresh();
    reset.focus();
    say("Example reset to 8h for Member A and 2h for Member B, with 8h available each.");
  });

  render();
})();
