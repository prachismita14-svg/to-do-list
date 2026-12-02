const STORAGE_KEY = "chat-todo-tasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const countEl = document.getElementById("count");
const clearBtn = document.getElementById("clear-done");

// 1. App state: one array of task objects, e.g.
//    { id: "k3j2...", text: "Buy milk", done: false, createdAt: 1764560000000 }
let tasks = loadTasks();
render();

// 2. Local storage: it only stores strings, so we convert with JSON
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];   // storage blocked or data corrupted: start fresh
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // storage full or blocked: the app still works, it just won't persist
  }
}

// 3. Actions: change the state, save it, then redraw
function addTask(text) {
  tasks.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    text,
    done: false,
    createdAt: Date.now(),
  });
  update();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) task.done = !task.done;
  update();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  update();
}

function clearCompleted() {
  tasks = tasks.filter((t) => !t.done);
  update();
}

function update() {
  saveTasks();
  render();
}

// 4. Render: rebuild the list from the state
function render() {
  list.innerHTML = "";

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task" + (task.done ? " done" : "");
    li.dataset.id = task.id;

    const check = document.createElement("button");
    check.className = "check";
    check.type = "button";
    check.dataset.action = "toggle";
    check.setAttribute("aria-pressed", String(task.done));
    check.setAttribute("aria-label", task.done ? "Mark as not done" : "Mark as done");

    const body = document.createElement("div");
    body.className = "task-body";

    const text = document.createElement("p");
    text.className = "task-text";
    text.textContent = task.text;          // textContent (not innerHTML) keeps user input safe

    const time = document.createElement("p");
    time.className = "task-time";
    time.textContent = formatTime(task.createdAt);

    body.append(text, time);

    const del = document.createElement("button");
    del.className = "delete";
    del.type = "button";
    del.dataset.action = "delete";
    del.setAttribute("aria-label", "Delete task");
    del.textContent = "×";

    li.append(check, body, del);
    list.append(li);
  });

  const left = tasks.filter((t) => !t.done).length;
  countEl.textContent = `${left} left`;
  clearBtn.hidden = !tasks.some((t) => t.done);

  list.scrollTop = list.scrollHeight;      // keep newest task in view, like a chat
}

function formatTime(timestamp) {
  const d = new Date(timestamp);
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return d.toDateString() === new Date().toDateString()
    ? time
    : `${d.toLocaleDateString([], { day: "numeric", month: "short" })}, ${time}`;
}

// 5. Events
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTask(text);
  input.value = "";
  input.focus();
});

// Event delegation: one listener on the list handles every task's buttons
list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.closest(".task").dataset.id;
  if (button.dataset.action === "toggle") toggleTask(id);
  if (button.dataset.action === "delete") deleteTask(id);
});

clearBtn.addEventListener("click", clearCompleted);
