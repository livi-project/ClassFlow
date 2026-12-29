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

// Sort Dropdown Elements
const sortTasks = document.getElementById("sortTasks");
const sortToggle = document.getElementById("sortToggle");
const sortLabel = document.getElementById("sortLabel");
const sortMenu = document.getElementById("sortMenu");
const sortOptions = document.querySelectorAll("[data-sort]");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");

// Edit Modal Elements
const editModal = document.getElementById("editModal");
const editTitle = document.getElementById("editTitle");
const editDeadline = document.getElementById("editDeadline");
const editPriority = document.getElementById("editPriority");
const cancelEdit = document.getElementById("cancelEdit");
const saveEdit = document.getElementById("saveEdit");

let editingTask = null;

let tasks = JSON.parse(localStorage.getItem("classFlowTasks")) || [];
let activeFilter = "all";

// Add Task Button
addTaskBtn.addEventListener("click", addTask);

// Priority Dropdown
// Sort Dropdown
sortToggle.addEventListener("click", function (event) {
    event.stopPropagation();
    sortMenu.classList.toggle("show");
});

sortOptions.forEach(function (option) {
    option.addEventListener("click", function () {
        const selectedSort = option.dataset.sort;

        sortTasks.value = selectedSort;
        sortLabel.textContent = option.textContent;

        sortMenu.classList.remove("show");

        renderTasks();
    });
});

// Close Sort Menu
document.addEventListener("click", function (event) {
    if (!event.target.closest(".sort-picker")) {
        sortMenu.classList.remove("show");
    }
});

priorityToggle.addEventListener("click", function () {
    priorityMenu.classList.toggle("show");
});

priorityOptions.forEach(function (option) {
    option.addEventListener("click", function () {
        const priority = option.dataset.priority;

        taskPriority.value = priority;
        priorityLabel.textContent =
            priority.charAt(0).toUpperCase() +
            priority.slice(1) + " Priority";

        priorityMenu.classList.remove("show");
    });
});

// Close priority menu
document.addEventListener("click", function (event) {
    if (!event.target.closest(".priority-picker")) {
        priorityMenu.classList.remove("show");
    }
});

// Enter to add task
taskTitle.addEventListener("keypress", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        addTask();
    }
});

// Save Tasks
function saveTasks() {
    localStorage.setItem("classFlowTasks", JSON.stringify(tasks));
}

// Update Counter
function updateCounter() {
    const completed = tasks.filter(task => task.completed).length;
    const total = tasks.length;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressBar").style.width =
        percentage + "%";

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

        checkbox.addEventListener("change", function () {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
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

        deleteBtn.addEventListener("click", function () {
            tasks = tasks.filter(item => item.id !== task.id);
            saveTasks();
            renderTasks();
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

// Sort Tasks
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

// Close Modal When Clicking Outside
editModal.addEventListener("click", function (event) {
    if (event.target === editModal) {
        editModal.classList.remove("show");
        editingTask = null;
    }
});

// Save Edit
saveEdit.addEventListener("click", function () {
    if (!editingTask) return;

    const newTitle = editTitle.value.trim();

    if (newTitle === "") {
        alert("Task title cannot be empty!");
        return;
    }

    editingTask.text = newTitle;
    editingTask.deadline = editDeadline.value;
    editingTask.priority = editPriority.value;

    saveTasks();

    editModal.classList.remove("show");
    editingTask = null;

    renderTasks();
}); 

// Add New Task
function addTask() {
    const task = taskTitle.value.trim();
    const deadline = taskDeadline.value;
    const priority = taskPriority.value;

    if (task === "") {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        id: Date.now(),
        text: task,
        deadline: deadline,
        priority: priority,
        completed: false
    });

    saveTasks();
    renderTasks();

    taskTitle.value = "";
    taskDeadline.value = "";
    taskPriority.value = "medium";
    priorityLabel.textContent = "Medium Priority";
    priorityMenu.classList.remove("show");
}

// Initial Display
renderTasks();