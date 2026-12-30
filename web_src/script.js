const $ = (id) => document.getElementById(id);
const API = "http://127.0.0.1:3000/api";

const taskTitle = $("taskTitle");
const searchTask = $("searchTask");
const taskDeadline = $("taskDeadline");
const taskPriority = $("taskPriority");
const taskCategory = $("taskCategory");
const priorityToggle = $("priorityToggle");
const priorityLabel = $("priorityLabel");
const priorityMenu = $("priorityMenu");
const addTaskBtn = $("addTaskBtn");
const taskList = $("taskList");
const sortTasks = $("sortTasks");
const sortToggle = $("sortToggle");
const sortLabel = $("sortLabel");
const sortMenu = $("sortMenu");
const editModal = $("editModal");
const editTitle = $("editTitle");
const editDeadline = $("editDeadline");
const editPriority = $("editPriority");

let tasks = [];
let activeFilter = "all";
let editingTask = null;
let token = localStorage.getItem("classflowToken") || "";

function msg(text) { $("authMsg").textContent = text; }
function cap(s) { return s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s; }

async function api(path, opts = {}) {
  const r = await fetch(API + path, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(opts.headers || {}),
    },
  });
  const j = await r.json();
  if (!j.success) throw new Error(j.message || "Request failed");
  return j.data;
}

async function loadTasks() {
  if (!token) { tasks = []; renderTasks(); msg("Please login first. Tasks sync through the server."); return; }
  try {
    const data = await api("/tasks");
    tasks = data.map((t) => ({
      id: t.id,
      text: t.title,
      deadline: t.deadline ? String(t.deadline).slice(0, 10) : "",
      priority: (t.priority || "Medium").toLowerCase(),
      completed: t.status === "Completed",
      category: t.category || "Assignments",
      status: t.status || "To Do",
    }));
    renderTasks();
    msg("Logged in. Tasks loaded from server.");
  } catch (e) { msg(e.message); }
}

async function updateTask(task, changes) {
  await api("/tasks/" + task.id, {
    method: "PUT",
    body: JSON.stringify({
      title: changes.title ?? task.text,
      deadline: changes.deadline ?? (task.deadline || null),
      priority: cap(changes.priority ?? task.priority),
      category: changes.category ?? task.category ?? "Assignments",
      status: changes.status ?? (task.completed ? "Completed" : "To Do"),
    }),
  });
  await loadTasks();
}

function updateCounter() {
  const completed = tasks.filter((t) => t.completed).length;
  $("totalTasks").textContent = tasks.length;
  $("completedTasks").textContent = completed;
  const pct = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);
  $("progressBar").style.width = pct + "%";
  $("progressPercentage").textContent = pct + "%";
}

function renderTasks() {
  taskList.innerHTML = "";
  let visible = tasks.filter((t) =>
    activeFilter === "all" ? true : activeFilter === "completed" ? t.completed : !t.completed
  );
  const q = searchTask.value.toLowerCase().trim();
  visible = visible.filter((t) => t.text.toLowerCase().includes(q));

  if (sortTasks.value === "priority") {
    const order = { high: 1, medium: 2, low: 3 };
    visible = [...visible].sort((a, b) => order[a.priority] - order[b.priority]);
  } else if (sortTasks.value === "deadline") {
    visible = [...visible].sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });
  }

  visible.forEach((task) => {
    const li = document.createElement("li");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", async () => {
      try { await updateTask(task, { status: checkbox.checked ? "Completed" : "To Do" }); }
      catch (e) { msg(e.message); checkbox.checked = task.completed; }
    });

    const info = document.createElement("div");
    info.className = "task-info";
    const text = document.createElement("span");
    text.textContent = task.text;
    text.style.textDecoration = task.completed ? "line-through" : "none";
    text.style.opacity = task.completed ? "0.5" : "1";

    const priorityText = document.createElement("small");
    priorityText.className = "task-priority " + task.priority;
    priorityText.textContent = task.priority.toUpperCase() + " PRIORITY · " + task.category;

    const deadlineText = document.createElement("small");
    deadlineText.className = "task-deadline";
    if (!task.deadline) {
      deadlineText.textContent = "No deadline";
    } else {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const diff = Math.round((new Date(task.deadline + "T00:00:00") - today) / 86400000);
      deadlineText.textContent =
        diff < 0 && !task.completed ? "Overdue" :
        diff === 0 ? "Due today" :
        diff === 1 ? "Due tomorrow" : "Due in " + diff + " days";
    }
    info.append(text, priorityText, deadlineText);

    const actions = document.createElement("div");
    actions.className = "task-actions";
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => {
      editingTask = task;
      editTitle.value = task.text;
      editDeadline.value = task.deadline || "";
      editPriority.value = task.priority;
      editModal.classList.add("show");
    });
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", async () => {
      try { await api("/tasks/" + task.id, { method: "DELETE" }); await loadTasks(); }
      catch (e) { msg(e.message); }
    });
    actions.append(editBtn, deleteBtn);
    li.append(checkbox, info, actions);
    taskList.appendChild(li);
  });

  updateCounter();
}

async function addTask() {
  const title = taskTitle.value.trim();
  if (!title) return alert("Enter task title");
  if (!token) return msg("Please login first.");
  try {
    await api("/tasks", {
      method: "POST",
      body: JSON.stringify({
        title,
        deadline: taskDeadline.value || null,
        priority: cap(taskPriority.value),
        category: taskCategory.value,
        status: "To Do",
      }),
    });
    taskTitle.value = "";
    taskDeadline.value = "";
    await loadTasks();
  } catch (e) { msg(e.message); }
}

addTaskBtn.addEventListener("click", addTask);
taskTitle.addEventListener("keypress", (e) => {
  if (e.key === "Enter") { e.preventDefault(); addTask(); }
});
searchTask.addEventListener("input", renderTasks);
sortTasks.addEventListener("change", renderTasks);

document.querySelectorAll(".filter-btn").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    renderTasks();
  });
});

priorityToggle.addEventListener("click", () => priorityMenu.classList.toggle("show"));
document.querySelectorAll("[data-priority]").forEach((option) => {
  option.addEventListener("click", () => {
    taskPriority.value = option.dataset.priority;
    priorityLabel.textContent = cap(option.dataset.priority) + " Priority";
    priorityMenu.classList.remove("show");
  });
});

sortToggle.addEventListener("click", (e) => { e.stopPropagation(); sortMenu.classList.toggle("show"); });
document.querySelectorAll("[data-sort]").forEach((option) => {
  option.addEventListener("click", () => {
    sortTasks.value = option.dataset.sort;
    sortLabel.textContent = option.textContent;
    sortMenu.classList.remove("show");
    renderTasks();
  });
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".priority-picker")) priorityMenu.classList.remove("show");
  if (!e.target.closest(".sort-picker")) sortMenu.classList.remove("show");
});

$("cancelEdit").addEventListener("click", () => {
  editModal.classList.remove("show");
  editingTask = null;
});
editModal.addEventListener("click", (e) => {
  if (e.target === editModal) { editModal.classList.remove("show"); editingTask = null; }
});
$("saveEdit").addEventListener("click", async () => {
  if (!editingTask) return;
  const title = editTitle.value.trim();
  if (!title) return alert("Task title cannot be empty!");
  try {
    const task = editingTask;
    editModal.classList.remove("show");
    editingTask = null;
    await updateTask(task, {
      title,
      deadline: editDeadline.value || null,
      priority: editPriority.value,
    });
  } catch (e) { msg(e.message); }
});

$("registerBtn").addEventListener("click", async () => {
  try {
    await api("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name: $("regName").value, email: $("authEmail").value, password: $("authPassword").value }),
    });
    msg("Registered. Now login.");
  } catch (e) { msg(e.message); }
});
$("loginBtn").addEventListener("click", async () => {
  try {
    const d = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: $("authEmail").value, password: $("authPassword").value }),
    });
    token = d.token;
    localStorage.setItem("classflowToken", token);
    if (window.classflow) window.classflow.logActivity("login " + d.user.email);
    await loadTasks();
  } catch (e) { msg(e.message); }
});
$("logoutBtn").addEventListener("click", () => {
  token = "";
  localStorage.removeItem("classflowToken");
  tasks = [];
  renderTasks();
  msg("Logged out.");
});

loadTasks();
