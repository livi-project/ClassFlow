// =====================================
// CLASSFLOW - AUTHENTICATION
// =====================================

const authPage = document.getElementById("authPage");
const dashboardPage = document.getElementById("dashboardPage");

const authForm = document.getElementById("authForm");
const authName = document.getElementById("authName");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");

const authMessage = document.getElementById("authMessage");
const authError = document.getElementById("authError");
const authSwitchText = document.getElementById("authSwitchText");
const authSwitchBtn = document.getElementById("authSwitchBtn");

const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");
const logoutBtn = document.getElementById("logoutBtn");
const welcomeUser = document.getElementById("welcomeUser");
// Electron Desktop Features
const electronTools = document.getElementById("electronTools");
const exportTasksBtn = document.getElementById("exportTasksBtn");
const notificationBtn = document.getElementById("notificationBtn");

const API_URL = "/api";

let authMode = "login";
let token = localStorage.getItem("classFlowToken");


// Switch Login / Register
authSwitchBtn.addEventListener("click", function (event) {
    event.preventDefault();

    authError.textContent = "";

    if (authMode === "login") {
        authMode = "register";

        authMessage.textContent = "Create your ClassFlow account!";
        authSwitchText.textContent = "Already have an account?";
        authSwitchBtn.textContent = "Login";

        authName.hidden = false;
        authName.required = true;
        authName.autocomplete = "name";

        authPassword.autocomplete = "new-password";

        loginBtn.hidden = true;
        registerBtn.hidden = false;
        registerBtn.type = "submit";

    } else {
        authMode = "login";

        authMessage.textContent = "Welcome back! Please login to continue.";
        authSwitchText.textContent = "Don't have an account?";
        authSwitchBtn.textContent = "Register";

        authName.hidden = true;
        authName.required = false;

        authPassword.autocomplete = "current-password";

        loginBtn.hidden = false;
        registerBtn.hidden = true;
    }
});


// Authentication Form
authForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    authError.textContent = "";

    const email = authEmail.value.trim();
    const password = authPassword.value;

    try {
        if (authMode === "register") {
            const name = authName.value.trim();

            if (!name) {
                authError.textContent = "Please enter your name.";
                return;
            }

            const registerResponse = await fetch(API_URL + "/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })
            });

            const registerResult = await registerResponse.json();

            if (!registerResponse.ok || !registerResult.success) {
                throw new Error(registerResult.message || "Registration failed.");
            }

            // Automatically login after registration
            const loginResponse = await fetch(API_URL + "/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const loginResult = await loginResponse.json();

            if (!loginResponse.ok || !loginResult.success) {
                throw new Error(loginResult.message || "Account created. Please login.");
            }

            token = loginResult.data.token;
            localStorage.setItem("classFlowToken", token);

            await showDashboard(loginResult.data.user);

        } else {
            const response = await fetch(API_URL + "/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Login failed.");
            }

            token = result.data.token;
            localStorage.setItem("classFlowToken", token);

            await showDashboard(result.data.user);
        }

    } catch (error) {
        authError.textContent = error.message;
    }
});


// Show Dashboard
async function showDashboard(user) {
    authPage.hidden = true;
    dashboardPage.hidden = false;

    welcomeUser.textContent = "Logged in as " + user.name;

    await loadTasks();
}


// Logout
logoutBtn.addEventListener("click", function () {
    localStorage.removeItem("classFlowToken");

    token = null;
    tasks = [];

    dashboardPage.hidden = true;
    authPage.hidden = false;

    authMode = "login";

    authForm.reset();
    authName.hidden = true;
    authName.required = false;

    loginBtn.hidden = false;
    registerBtn.hidden = true;

    authMessage.textContent = "Welcome back! Please login to continue.";
    authSwitchText.textContent = "Don't have an account?";
    authSwitchBtn.textContent = "Register";

    authError.textContent = "";
});


// Check Existing Login
async function checkLogin() {
    if (!token) {
        authPage.hidden = false;
        dashboardPage.hidden = true;
        return;
    }

    try {
        const response = await fetch(API_URL + "/auth/profile", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error("Session expired.");
        }

        await showDashboard(result.data);

    } catch (error) {
        localStorage.removeItem("classFlowToken");
        token = null;

        authPage.hidden = false;
        dashboardPage.hidden = true;
    }
}


// =====================================
// CLASSFLOW - TASK MANAGEMENT
// =====================================

const taskTitle = document.getElementById("taskTitle");
const searchTask = document.getElementById("searchTask");
const taskDeadline = document.getElementById("taskDeadline");
const taskPriority = document.getElementById("taskPriority");

const priorityToggle = document.getElementById("priorityToggle");
const priorityLabel = document.getElementById("priorityLabel");
const priorityMenu = document.getElementById("priorityMenu");
const priorityOptions = document.querySelectorAll("[data-priority]");

const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const sortTasks = document.getElementById("sortTasks");
const sortToggle = document.getElementById("sortToggle");
const sortLabel = document.getElementById("sortLabel");
const sortMenu = document.getElementById("sortMenu");
const sortOptions = document.querySelectorAll("[data-sort]");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");

const editModal = document.getElementById("editModal");
const editTitle = document.getElementById("editTitle");
const editDeadline = document.getElementById("editDeadline");
const editPriority = document.getElementById("editPriority");
const cancelEdit = document.getElementById("cancelEdit");
const saveEdit = document.getElementById("saveEdit");

let tasks = [];
let activeFilter = "all";
let editingTask = null;
// =====================================
// ELECTRON DESKTOP FEATURES
// =====================================

if (window.classflow) {

    // Show Electron tools only in desktop app
    electronTools.hidden = false;

    // Export Tasks to CSV
    exportTasksBtn.addEventListener("click", async function () {

        const exportData = tasks.map(task => ({
            id: task.id,
            title: task.text,
            category: task.category || "",
            priority: task.priority,
            status: task.completed ? "Completed" : "To Do",
            deadline: task.deadline || ""
        }));

        try {
            await window.classflow.exportTasks(exportData);
            await window.classflow.logActivity("Tasks exported to CSV");
            alert("Tasks exported successfully!");
        } catch (error) {
            alert("Failed to export tasks.");
            console.error(error);
        }

    });

    // Desktop Notification
    notificationBtn.addEventListener("click", async function () {

        try {
            const result = await window.classflow.showNotification(
                "ClassFlow",
                "Stay focused, Stay on track!"
            );

            if (!result || !result.success) {
                throw new Error("Native notification unavailable");
            }

            await window.classflow.logActivity("Desktop notification requested");

        } catch (error) {
            console.warn("Native notification unavailable:", error);

            alert("ClassFlow Reminder: Stay focused and keep track of your academic tasks!");

            await window.classflow.logActivity("In-app notification displayed");
        }

    });

}

// API Helper
async function apiRequest(endpoint, options = {}) {
    const response = await fetch(API_URL + endpoint, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token,
            ...options.headers
        }
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        if (response.status === 401) {
            localStorage.removeItem("classFlowToken");
            token = null;
        }

        throw new Error(result.message || "Something went wrong.");
    }

    return result.data;
}


// Convert Database Task to Frontend Task
function convertTask(task) {
    return {
        id: task.id,
        text: task.title,
        category: task.category || "Assignments",
        deadline: task.deadline
            ? String(task.deadline).slice(0, 10)
            : "",
        priority: (task.priority || "Medium").toLowerCase(),
        completed: task.status === "Completed"
    };
}

// Convert Frontend Task to Database Format
function convertTaskForDatabase(task) {
    return {
        title: task.text,
        deadline: task.deadline || null,
        priority: task.priority.charAt(0).toUpperCase() + task.priority.slice(1),
        status: task.completed ? "Completed" : "To Do"
    };
}


// Load Tasks from MySQL
async function loadTasks() {
    try {
        const data = await apiRequest("/tasks");

        tasks = data.map(convertTask);

        renderTasks();

    } catch (error) {
        alert("Could not load tasks: " + error.message);
    }
}


// Add Task Button
addTaskBtn.addEventListener("click", addTask);


// Priority Dropdown
priorityToggle.addEventListener("click", function (event) {
    event.stopPropagation();
    priorityMenu.classList.toggle("show");
});

priorityOptions.forEach(function (option) {
    option.addEventListener("click", function () {
        const priority = option.dataset.priority;

        taskPriority.value = priority;

        priorityLabel.textContent =
            priority.charAt(0).toUpperCase() + priority.slice(1) + " Priority";

        priorityMenu.classList.remove("show");
    });
});


// Sort Dropdown
sortToggle.addEventListener("click", function (event) {
    event.stopPropagation();
    sortMenu.classList.toggle("show");
});

sortOptions.forEach(function (option) {
    option.addEventListener("click", function () {
        sortTasks.value = option.dataset.sort;
        sortLabel.textContent = option.textContent;

        sortMenu.classList.remove("show");

        renderTasks();
    });
});


// Close Dropdowns
document.addEventListener("click", function (event) {
    if (!event.target.closest(".priority-picker")) {
        priorityMenu.classList.remove("show");
        sortMenu.classList.remove("show");
    }
});


// Enter to Add Task
taskTitle.addEventListener("keypress", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        addTask();
    }
});


// Update Counter
function updateCounter() {
    const completed = tasks.filter(task => task.completed).length;
    const total = tasks.length;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressBar").style.width = percentage + "%";

    document.getElementById("progressPercentage").textContent =
        percentage + "%";
}


// Render Tasks
function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (activeFilter === "pending") {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (activeFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    const searchText = searchTask.value.toLowerCase().trim();

    filteredTasks = filteredTasks.filter(task =>
        task.text.toLowerCase().includes(searchText)
    );

    // Sorting
    if (sortTasks.value === "priority") {
        const priorityOrder = {
            high: 1,
            medium: 2,
            low: 3
        };

        filteredTasks.sort((a, b) =>
            priorityOrder[a.priority || "medium"] -
            priorityOrder[b.priority || "medium"]
        );

    } else if (sortTasks.value === "deadline") {
        filteredTasks.sort((a, b) => {
            if (!a.deadline) return 1;
            if (!b.deadline) return -1;

            return new Date(a.deadline) - new Date(b.deadline);
        });
    }

    filteredTasks.forEach(function (task) {
        const li = document.createElement("li");

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", async function () {
            task.completed = checkbox.checked;

            try {
                await apiRequest("/tasks/" + task.id, {
                    method: "PUT",
                    body: JSON.stringify(convertTaskForDatabase(task))
                });

                renderTasks();

            } catch (error) {
                alert(error.message);
                await loadTasks();
            }
        });


        // Task Information
        const taskInfo = document.createElement("div");
        taskInfo.className = "task-info";

        const taskText = document.createElement("span");
        taskText.textContent = task.text;

        taskText.style.textDecoration =
            task.completed ? "line-through" : "none";

        taskText.style.opacity =
            task.completed ? "0.5" : "1";


        // Deadline
        const deadlineText = document.createElement("small");
        deadlineText.className = "task-deadline";

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (!task.deadline) {
            deadlineText.textContent = "No deadline";

        } else {
            const deadlineDate = new Date(task.deadline + "T00:00:00");

            const difference = Math.round(
                (deadlineDate - today) / (1000 * 60 * 60 * 24)
            );

            if (difference < 0 && !task.completed) {
                deadlineText.textContent = "Overdue";
                deadlineText.style.backgroundColor = "#ffe3e5";
                deadlineText.style.color = "#cf1e36";

            } else if (difference === 0) {
                deadlineText.textContent = "Due today";
                deadlineText.style.backgroundColor = "#fff0d5";
                deadlineText.style.color = "#c47a16";

            } else if (difference === 1) {
                deadlineText.textContent = "Due tomorrow";

            } else {
                deadlineText.textContent = "Due in " + difference + " days";
            }
        }


        // Priority Badge
        const priorityText = document.createElement("small");
        priorityText.className = "task-priority";

        priorityText.textContent =
            (task.priority || "medium").toUpperCase() + " PRIORITY";

        priorityText.classList.add(task.priority || "medium");

        taskInfo.append(taskText, priorityText, deadlineText);


        // Edit Button
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", function () {
            editingTask = task;

            editTitle.value = task.text;
            editDeadline.value = task.deadline || "";
            editPriority.value = task.priority || "medium";

            editModal.classList.add("show");
        });


        // Delete Button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", async function () {
            if (!confirm("Are you sure you want to delete this task?")) {
                return;
            }

            try {
                await apiRequest("/tasks/" + task.id, {
                    method: "DELETE"
                });

                tasks = tasks.filter(item => item.id !== task.id);

                renderTasks();

            } catch (error) {
                alert(error.message);
            }
        });


        // Button Container
        const taskActions = document.createElement("div");
        taskActions.className = "task-actions";

        taskActions.append(editBtn, deleteBtn);

        li.append(checkbox, taskInfo, taskActions);
        taskList.appendChild(li);
    });

    updateCounter();
}


// Search
searchTask.addEventListener("input", renderTasks);


// Sort
sortTasks.addEventListener("change", renderTasks);


// Filter Buttons
document.querySelectorAll(".filter-btn").forEach(function (button) {
    button.addEventListener("click", function () {
        activeFilter = button.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });
});


// Cancel Edit
cancelEdit.addEventListener("click", function () {
    editModal.classList.remove("show");
    editingTask = null;
});


// Close Modal Outside
editModal.addEventListener("click", function (event) {
    if (event.target === editModal) {
        editModal.classList.remove("show");
        editingTask = null;
    }
});


// Save Edit
saveEdit.addEventListener("click", async function () {
    if (!editingTask) return;

    const newTitle = editTitle.value.trim();

    if (newTitle === "") {
        alert("Task title cannot be empty!");
        return;
    }

    const updatedTask = {
        ...editingTask,
        text: newTitle,
        deadline: editDeadline.value,
        priority: editPriority.value
    };

    try {
        await apiRequest("/tasks/" + editingTask.id, {
            method: "PUT",
            body: JSON.stringify(convertTaskForDatabase(updatedTask))
        });

        Object.assign(editingTask, updatedTask);

        editModal.classList.remove("show");
        editingTask = null;

        renderTasks();

    } catch (error) {
        alert(error.message);
    }
});


// Add New Task
async function addTask() {
    const text = taskTitle.value.trim();
    const deadline = taskDeadline.value;
    const priority = taskPriority.value;

    if (text === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        text: text,
        deadline: deadline,
        priority: priority,
        completed: false
    };

    try {
        const savedTask = await apiRequest("/tasks", {
            method: "POST",
            body: JSON.stringify(convertTaskForDatabase(newTask))
        });

        tasks.push(convertTask(savedTask));

        taskTitle.value = "";
        taskDeadline.value = "";
        taskPriority.value = "medium";

        priorityLabel.textContent = "Medium Priority";
        priorityMenu.classList.remove("show");

        renderTasks();

    } catch (error) {
        alert("Could not add task: " + error.message);
    }
}


// Initial Setup
renderTasks();
checkLogin();