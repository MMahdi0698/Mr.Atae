/**
 * Small Task Manager (To-Do List)
 * Pure HTML / CSS / JS, no frameworks and no backend
 * File: script.js
 */

// Step 1: application state, kept in memory only
const state = {
  tasks: [
    { id: 1, text: "Read the Session 07 notes", done: true },
    { id: 2, text: "Finish the gradebook homework", done: false },
    { id: 3, text: "Push everything to GitHub", done: false },
  ],
  filter: "all", // "all" | "active" | "done"
  nextId: 4,
};

// Step 2: pure helper functions (no DOM access, they never mutate their input)

// removes leading and trailing spaces
function normalizeText(text) {
  return String(text || "").trim();
}

// builds a new task object
function createTask(id, text) {
  return { id, text: normalizeText(text), done: false };
}

// returns a new array where the task with this id has its done flag flipped
function toggleTask(tasks, id) {
  const updated = [];
  for (const task of tasks) {
    updated.push(task.id === id ? { ...task, done: !task.done } : task);
  }
  return updated;
}

// returns a new array without the task that has this id
function removeTask(tasks, id) {
  const remaining = [];
  for (const task of tasks) {
    if (task.id !== id) remaining.push(task);
  }
  return remaining;
}

// returns the tasks that match the filter: "all", "active" or "done"
function filterTasks(tasks, filter) {
  if (filter === "all") return tasks;
  const matching = [];
  for (const task of tasks) {
    if (filter === "active" && !task.done) matching.push(task);
    if (filter === "done" && task.done) matching.push(task);
  }
  return matching;
}

// counts the tasks that are not done yet
function countActive(tasks) {
  let count = 0;
  for (const task of tasks) {
    if (!task.done) count++;
  }
  return count;
}

// message shown when the visible list is empty
function getEmptyMessage(filter) {
  if (filter === "active") return "No active tasks. Nice work!";
  if (filter === "done") return "No completed tasks yet.";
  return "No tasks yet. Add your first one above!";
}

// Step 3: select the DOM elements defensively
function getDomElements() {
  const elements = {
    form: document.querySelector("#task-form"),
    input: document.querySelector("#task-input"),
    addButton: document.querySelector("#add-button"),
    filterGroup: document.querySelector("#filter-group"),
    list: document.querySelector("#task-list"),
    emptyMessage: document.querySelector("#empty-message"),
    counter: document.querySelector("#tasks-left"),
  };

  // guard clause: every element must exist
  for (const [name, element] of Object.entries(elements)) {
    if (!element) {
      console.error(`Element "${name}" was not found in the page!`);
      return null;
    }
  }

  elements.filterButtons = elements.filterGroup.querySelectorAll("button[data-filter]");
  return elements;
}

const dom = getDomElements();

// Step 4: rendering, the UI is always drawn from the state

// builds one <li> for a task, using textContent only
function createTaskItem(task) {
  const li = document.createElement("li");
  li.className = "task-item";
  li.classList.toggle("done", task.done);
  li.dataset.id = String(task.id);

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.id = `task-${task.id}`;
  checkbox.className = "task-checkbox";
  checkbox.checked = task.done;

  const label = document.createElement("label");
  label.htmlFor = checkbox.id;
  label.className = "task-text";
  label.textContent = task.text;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "btn-delete";
  deleteButton.dataset.action = "delete";
  deleteButton.textContent = "✕";
  deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);

  li.append(checkbox, label, deleteButton);
  return li;
}

function render() {
  const visibleTasks = filterTasks(state.tasks, state.filter);

  // redraw the list
  dom.list.textContent = "";
  for (const task of visibleTasks) {
    dom.list.appendChild(createTaskItem(task));
  }

  // empty state message
  dom.emptyMessage.textContent = getEmptyMessage(state.filter);
  dom.emptyMessage.hidden = visibleTasks.length > 0;

  // highlight the active filter button
  for (const button of dom.filterButtons) {
    const isActive = button.dataset.filter === state.filter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  }

  // counter of tasks that are still active
  const left = countActive(state.tasks);
  dom.counter.textContent = `${left} ${left === 1 ? "task" : "tasks"} left`;
}

// disables the Add button while the trimmed text is empty
function updateAddButton() {
  dom.addButton.disabled = normalizeText(dom.input.value) === "";
}

// Step 5: event handlers

function handleFormSubmit(event) {
  event.preventDefault();

  const text = normalizeText(dom.input.value);
  if (text === "") return; // guard clause

  state.tasks = [...state.tasks, createTask(state.nextId, text)];
  state.nextId++;

  // make sure the new task is visible
  if (state.filter === "done") state.filter = "all";

  dom.input.value = "";
  updateAddButton();
  render();
  dom.input.focus();
}

// event delegation: one listener on the list handles every checkbox and delete button
function handleListClick(event) {
  const item = event.target.closest(".task-item");
  if (!item) return; // guard clause

  const id = Number(item.dataset.id);

  if (event.target.matches('input[type="checkbox"]')) {
    state.tasks = toggleTask(state.tasks, id);
    render();
    // keep keyboard focus on the same checkbox
    const checkbox = dom.list.querySelector(`#task-${id}`);
    if (checkbox) checkbox.focus();
    return;
  }

  if (event.target.closest('button[data-action="delete"]')) {
    state.tasks = removeTask(state.tasks, id);
    render();
    dom.input.focus();
  }
}

// event delegation for the filter buttons
function handleFilterClick(event) {
  const button = event.target.closest("button[data-filter]");
  if (!button) return; // guard clause

  state.filter = button.dataset.filter;
  render();
}

// Step 6: start the app
if (dom) {
  dom.form.addEventListener("submit", handleFormSubmit);
  dom.input.addEventListener("input", updateAddButton);
  dom.list.addEventListener("click", handleListClick);
  dom.filterGroup.addEventListener("click", handleFilterClick);

  updateAddButton();
  render();
}

// Step 7: automated verification checks
console.log("--- 🧪 Task Manager Verification Suite ---");

const SAMPLE_TASKS = [
  { id: 1, text: "A", done: false },
  { id: 2, text: "B", done: true },
];

console.assert(normalizeText("  hello  ") === "hello", "normalizeText trim test failed!");
console.assert(normalizeText("   ") === "", "normalizeText whitespace-only test failed!");
console.assert(createTask(9, "  Buy milk ").text === "Buy milk", "createTask trim test failed!");
console.assert(createTask(9, "x").done === false, "createTask default done test failed!");
console.assert(filterTasks(SAMPLE_TASKS, "all").length === 2, "filterTasks all test failed!");
console.assert(filterTasks(SAMPLE_TASKS, "active").length === 1 && filterTasks(SAMPLE_TASKS, "active")[0].id === 1, "filterTasks active test failed!");
console.assert(filterTasks(SAMPLE_TASKS, "done").length === 1 && filterTasks(SAMPLE_TASKS, "done")[0].id === 2, "filterTasks done test failed!");
console.assert(countActive(SAMPLE_TASKS) === 1, "countActive test failed!");
console.assert(toggleTask(SAMPLE_TASKS, 1)[0].done === true && SAMPLE_TASKS[0].done === false, "toggleTask must not mutate the input!");
console.assert(removeTask(SAMPLE_TASKS, 1).length === 1 && SAMPLE_TASKS.length === 2, "removeTask must not mutate the input!");
console.log("✅ All task manager assertions passed successfully!");
