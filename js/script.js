/* =========================================
   TASKFLOW - COMPLETE JAVASCRIPT
========================================= */

const STORAGE_KEY = "taskflow-tasks";

let tasks = loadTasks();
let currentFilter = "all";
let editingTaskId = null;


/* =========================================
   DOM ELEMENTS
========================================= */

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskDate = document.getElementById("task-date");
const taskPriority = document.getElementById("task-priority");

const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const taskCount = document.getElementById("task-count");

const editModal = document.getElementById("edit-modal");
const editTaskForm = document.getElementById("edit-task-form");
const editTaskInput = document.getElementById("edit-task-input");
const editTaskDate = document.getElementById("edit-task-date");
const editTaskPriority = document.getElementById("edit-task-priority");

const closeEditModalBtn = document.getElementById("close-edit-modal");
const cancelEditBtn = document.getElementById("cancel-edit");


/* =========================================
   LOCAL STORAGE
========================================= */

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);
        const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];

        if (!Array.isArray(parsedTasks)) return [];

        return parsedTasks.map(task => ({
            ...task,
            priority: task.priority || "medium",
            dueDate: task.dueDate || "",
            completed: Boolean(task.completed)
        }));

    } catch (error) {
        console.error("Error loading tasks:", error);
        return [];
    }
}


function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        return true;

    } catch (error) {
        console.error("Error saving tasks:", error);
        alert("Unable to save tasks. Please check your browser storage.");
        return false;
    }
}


/* =========================================
   DATE FUNCTIONS
========================================= */

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function formatDate(dateString) {
    if (!dateString) return "";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}


function updateDateDisplay() {
    const dateElement = document.getElementById("current-date");
    const yearElement = document.getElementById("current-year");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });
    }

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}


function isOverdue(task) {
    return Boolean(
        task.dueDate &&
        !task.completed &&
        task.dueDate < getToday()
    );
}


/* =========================================
   FILTER TASKS
========================================= */

function getFilteredTasks() {
    const today = getToday();

    switch (currentFilter) {

        case "active":
            return tasks.filter(task => !task.completed);

        case "completed":
            return tasks.filter(task => task.completed);

        case "today":
            return tasks.filter(task =>
                task.dueDate === today && !task.completed
            );

        case "upcoming":
            return tasks.filter(task =>
                task.dueDate > today && !task.completed
            );

        case "overdue":
            return tasks.filter(task => isOverdue(task));

        default:
            return tasks;
    }
}


/* =========================================
   MAIN DASHBOARD
========================================= */

function updateDashboard() {

    const total = tasks.length;

    const active = tasks.filter(
        task => !task.completed
    ).length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const overdue = tasks.filter(
        task => isOverdue(task)
    ).length;

    document.getElementById("total-count").textContent = total;
    document.getElementById("active-count").textContent = active;
    document.getElementById("completed-count").textContent = completed;
    document.getElementById("overdue-count").textContent = overdue;

    // Update all dashboard sections
    updateProgressDashboard();
    updateProductivityInsights();
}


/* =========================================
   PROGRESS TRACKING DASHBOARD
========================================= */

function updateProgressDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    const percentageElement = document.getElementById(
        "completion-percentage"
    );

    const progressBar = document.getElementById(
        "overall-progress-bar"
    );

    const description = document.getElementById(
        "progress-description"
    );

    const highCount = tasks.filter(
        task => task.priority === "high"
    ).length;

    const mediumCount = tasks.filter(
        task => task.priority === "medium"
    ).length;

    const lowCount = tasks.filter(
        task => task.priority === "low"
    ).length;

    if (percentageElement) {
        percentageElement.textContent = `${percentage}%`;
    }

    if (progressBar) {
        progressBar.style.width = `${percentage}%`;
        progressBar.setAttribute("aria-valuenow", percentage);
    }

    if (description) {

        if (total === 0) {
            description.textContent =
                "Let's get started! Add your first task.";

        } else if (percentage === 100) {
            description.textContent =
                "Amazing! All tasks completed. Great work!";

        } else {
            description.textContent =
                `${completed} of ${total} tasks completed. Keep going!`;
        }
    }

    const highElement = document.getElementById("high-priority-count");
    const mediumElement = document.getElementById("medium-priority-count");
    const lowElement = document.getElementById("low-priority-count");

    if (highElement) highElement.textContent = highCount;
    if (mediumElement) mediumElement.textContent = mediumCount;
    if (lowElement) lowElement.textContent = lowCount;
}


/* =========================================
   PRODUCTIVITY ANALYTICS
========================================= */

function updateProductivityInsights() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const completedPercentage = total === 0
        ? 0
        : (completed / total) * 100;

    const pendingPercentage = total === 0
        ? 0
        : (pending / total) * 100;

    const completedElement = document.getElementById(
        "analytics-completed"
    );

    const pendingElement = document.getElementById(
        "analytics-pending"
    );

    const completedBar = document.getElementById(
        "analytics-completed-bar"
    );

    const pendingBar = document.getElementById(
        "analytics-pending-bar"
    );

    const insightMessage = document.getElementById(
        "insight-message"
    );

    if (completedElement) {
        completedElement.textContent = completed;
    }

    if (pendingElement) {
        pendingElement.textContent = pending;
    }

    if (completedBar) {
        completedBar.style.width = `${completedPercentage}%`;
    }

    if (pendingBar) {
        pendingBar.style.width = `${pendingPercentage}%`;
    }

    if (insightMessage) {

        let message;

        if (total === 0) {
            message = "Add your first task to discover your productivity.";

        } else if (completed === total) {
            message = "Outstanding! All your tasks are completed.";

        } else if (completedPercentage >= 75) {
            message = "Excellent progress! You're almost there.";

        } else if (completedPercentage >= 40) {
            message = "Good progress! Keep moving forward.";

        } else if (completed > 0) {
            message = "Nice start! Keep building your momentum.";

        } else {
            message = "Your tasks are ready. Let's get started!";
        }

        insightMessage.textContent = message;
    }
}


/* =========================================
   EMPTY STATE
========================================= */

function updateEmptyMessage() {

    const messages = {
        all: "No tasks yet. Add your first task!",
        active: "No active tasks. You're all caught up!",
        completed: "No completed tasks yet.",
        today: "No tasks scheduled for today.",
        upcoming: "No upcoming tasks. Plan ahead!",
        overdue: "Great! You have no overdue tasks."
    };

    emptyMessage.textContent = messages[currentFilter] || messages.all;
}


/* =========================================
   CREATE TASK ELEMENT
========================================= */

function createTaskElement(task) {

    const li = document.createElement("li");
    li.className = "task-item";

    if (task.completed) {
        li.classList.add("completed-task");
    }

    if (isOverdue(task)) {
        li.classList.add("overdue-task");
    }

    const main = document.createElement("div");
    main.className = "task-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;

    checkbox.setAttribute(
        "aria-label",
        `Mark ${task.text} as ${task.completed ? "active" : "completed"}`
    );

    checkbox.addEventListener("change", () => {
        toggleTask(task.id);
    });

    const content = document.createElement("div");
    content.className = "task-content";

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.text;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    if (task.dueDate) {
        const date = document.createElement("span");
        date.className = "task-date";
        date.textContent = formatDate(task.dueDate);
        meta.appendChild(date);
    }

    const priority = document.createElement("span");
    priority.className = `priority-badge priority-${task.priority}`;
    priority.textContent =
        task.priority.charAt(0).toUpperCase() +
        task.priority.slice(1);

    meta.appendChild(priority);

    if (isOverdue(task)) {
        const overdueBadge = document.createElement("span");
        overdueBadge.className = "overdue-badge";
        overdueBadge.textContent = "Overdue";
        meta.appendChild(overdueBadge);
    }

    if (task.completed) {
        const completedBadge = document.createElement("span");
        completedBadge.className = "completed-badge";
        completedBadge.textContent = "Completed";
        meta.appendChild(completedBadge);
    }

    content.appendChild(title);
    content.appendChild(meta);

    main.appendChild(checkbox);
    main.appendChild(content);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "task-action-btn edit-btn";
    editBtn.textContent = "Edit";

    editBtn.addEventListener("click", () => {
        openEditModal(task.id);
    });

    const completeBtn = document.createElement("button");
    completeBtn.type = "button";
    completeBtn.className = "task-action-btn complete-btn";
    completeBtn.textContent = task.completed ? "Undo" : "Complete";

    completeBtn.addEventListener("click", () => {
        toggleTask(task.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "task-action-btn delete-btn";
    deleteBtn.textContent = "Delete";

    deleteBtn.addEventListener("click", () => {
        deleteTask(task.id);
    });

    actions.appendChild(editBtn);
    actions.appendChild(completeBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(main);
    li.appendChild(actions);

    return li;
}


/* =========================================
   RENDER TASKS
========================================= */

function renderTasks() {

    taskList.replaceChildren();

    const filteredTasks = getFilteredTasks();

    filteredTasks.forEach(task => {
        taskList.appendChild(createTaskElement(task));
    });

    if (filteredTasks.length === 0) {
        emptyMessage.hidden = false;
        updateEmptyMessage();
    } else {
        emptyMessage.hidden = true;
    }

    taskCount.textContent =
        `${filteredTasks.length} ${
            filteredTasks.length === 1 ? "task" : "tasks"
        }`;

    updateDashboard();
}


/* =========================================
   ADD TASK
========================================= */

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const text = taskInput.value.trim();
    const dueDate = taskDate.value;
    const priority = taskPriority.value;

    if (!text) {
        taskInput.focus();
        return;
    }

    const newTask = {
        id: Date.now().toString() +
            Math.random().toString(16).slice(2),
        text: text,
        dueDate: dueDate,
        priority: priority,
        completed: false
    };

    tasks.unshift(newTask);

    if (!saveTasks()) {
        tasks.shift();
        return;
    }

    taskForm.reset();

    currentFilter = "all";
    updateActiveFilter();

    renderTasks();

    taskInput.focus();
});


/* =========================================
   EDIT TASK
========================================= */

function openEditModal(taskId) {

    const task = tasks.find(
        item => String(item.id) === String(taskId)
    );

    if (!task) return;

    editingTaskId = taskId;

    editTaskInput.value = task.text;
    editTaskDate.value = task.dueDate || "";
    editTaskPriority.value = task.priority || "medium";

    editModal.hidden = false;
    document.body.style.overflow = "hidden";

    editTaskInput.focus();
}


function closeEditModal() {

    editModal.hidden = true;
    document.body.style.overflow = "";

    editingTaskId = null;

    editTaskForm.reset();
}


editTaskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (editingTaskId === null) return;

    const text = editTaskInput.value.trim();

    if (!text) {
        editTaskInput.focus();
        return;
    }

    const taskIndex = tasks.findIndex(
        task => String(task.id) === String(editingTaskId)
    );

    if (taskIndex === -1) return;

    const previousTask = { ...tasks[taskIndex] };

    tasks[taskIndex] = {
        ...tasks[taskIndex],
        text: text,
        dueDate: editTaskDate.value,
        priority: editTaskPriority.value
    };

    if (!saveTasks()) {
        tasks[taskIndex] = previousTask;
        return;
    }

    closeEditModal();
    renderTasks();
});


closeEditModalBtn.addEventListener("click", closeEditModal);
cancelEditBtn.addEventListener("click", closeEditModal);


editModal.addEventListener("click", function(event) {
    if (event.target === editModal) {
        closeEditModal();
    }
});


document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && !editModal.hidden) {
        closeEditModal();
    }
});


/* =========================================
   COMPLETE / UNDO TASK
========================================= */

function toggleTask(taskId) {

    const taskIndex = tasks.findIndex(
        task => String(task.id) === String(taskId)
    );

    if (taskIndex === -1) return;

    const previousStatus = tasks[taskIndex].completed;

    tasks[taskIndex].completed = !previousStatus;

    if (!saveTasks()) {
        tasks[taskIndex].completed = previousStatus;
        return;
    }

    renderTasks();
}


/* =========================================
   DELETE TASK
========================================= */

function deleteTask(taskId) {

    const taskIndex = tasks.findIndex(
        task => String(task.id) === String(taskId)
    );

    if (taskIndex === -1) return;

    const deletedTask = tasks[taskIndex];

    tasks.splice(taskIndex, 1);

    if (!saveTasks()) {
        tasks.splice(taskIndex, 0, deletedTask);
        return;
    }

    renderTasks();
}


/* =========================================
   FILTER BUTTONS
========================================= */

function updateActiveFilter() {

    document.querySelectorAll(".filter-btn").forEach(button => {

        const isActive = button.dataset.filter === currentFilter;

        button.classList.toggle("active", isActive);

        button.setAttribute("aria-pressed", String(isActive));
    });
}


document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function() {

        currentFilter = this.dataset.filter;

        updateActiveFilter();
        renderTasks();
    });
});


/* =========================================
   INITIALIZE APPLICATION
========================================= */

updateDateDisplay();
updateActiveFilter();
renderTasks();