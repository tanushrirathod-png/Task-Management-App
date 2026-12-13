const API_URL = "http://localhost:5000/tasks";
const taskInput = document.getElementById("taskInput");
const taskDueDate = document.getElementById("taskDueDate");
const taskFilter = document.getElementById("taskFilter");
const searchTask = document.getElementById("searchTask");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskPriority = document.getElementById("taskPriority");

// Save Tasks
function saveTasks() {
    localStorage.setItem("tasks", taskList.innerHTML);
}

// Add Task
function addTask(task, completed = false, priority = "Medium", dueDate = "", id = null) {

    let li = document.createElement("li");
    li.dataset.id = id;
    li.dataset.priority = priority;
li.dataset.dueDate = dueDate;


    let taskText = document.createElement("span");
    taskText.textContent = task;
    let priorityText = document.createElement("span");
priorityText.textContent = " [" + priority + " Priority]";
priorityText.className = "priority";
priorityText.setAttribute("data-priority", priority);
let dueDateText = document.createElement("span");

if (dueDate !== "") {
    dueDateText.textContent = " | Due: " + dueDate;
} else {
    dueDateText.textContent = "";
}

dueDateText.className = "due-date";

    let completeBtn = document.createElement("button");
    completeBtn.textContent = completed ? "Completed" : "Complete";

    let editBtn = document.createElement("button");
    editBtn.textContent = "Edit";

    let deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";

    if (completed) {
        taskText.style.textDecoration = "line-through";
        taskText.style.color = "green";
        completeBtn.disabled = true;
    }

    li.appendChild(taskText);
    li.appendChild(priorityText);
    li.appendChild(dueDateText);
    li.appendChild(completeBtn);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);

    taskList.appendChild(li);

    attachEvents(li);
}

// Button Events
function attachEvents(li) {

    let taskText = li.querySelector("span");
    let buttons = li.querySelectorAll("button");

    let completeBtn = buttons[0];

    // Support tasks saved before Edit feature
    if (buttons.length === 2) {
        let editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        li.insertBefore(editBtn, buttons[1]);
        buttons = li.querySelectorAll("button");
    }

    let editBtn = buttons[1];
    let deleteBtn = buttons[2];

    // Complete Task
    completeBtn.addEventListener("click", async function() {

    const id = li.dataset.id;

    await fetch(`${API_URL}/${id}/complete`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            completed: true
        })
    });

    loadTasksFromBackend();

});

    // Edit Task
    editBtn.addEventListener("click", async function() {

    let updatedTask = prompt("Edit your task:", taskText.textContent);

    if (updatedTask !== null && updatedTask.trim() !== "") {

        const id = li.dataset.id;

        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: updatedTask.trim(),
                priority: li.dataset.priority || "Medium",
                dueDate: li.dataset.dueDate || "",
                completed: false
            })
        });

        if (response.ok) {
            loadTasksFromBackend();
        }
    }
});

    // Delete Task
    deleteBtn.addEventListener("click", async function() {

    const id = li.dataset.id;

    await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    loadTasksFromBackend();

});

}
// Filter and Search Tasks
function filterTasks() {

    let filterValue = taskFilter.value;
    let searchValue = searchTask.value.toLowerCase().trim();

    let tasks = taskList.children;

    Array.from(tasks).forEach(function(li) {

        let taskText = li.querySelector("span").textContent.toLowerCase();
        let completeBtn = li.querySelector("button");

        let isCompleted = completeBtn.textContent === "Completed";

        let matchesSearch = taskText.includes(searchValue);

        let matchesFilter =
            filterValue === "all" ||
            (filterValue === "pending" && !isCompleted) ||
            (filterValue === "completed" && isCompleted);

        li.style.display =
            matchesSearch && matchesFilter ? "list-item" : "none";

    });
}
// Load Tasks from Backend
async function loadTasksFromBackend() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();

        taskList.innerHTML = "";

        tasks.forEach(task => {
            addTask(
    task.title,
    task.completed === 1,
    task.priority,
    task.dueDate || "",
    task.id
);
        });

    } catch (error) {
        console.log("Error loading tasks:", error);
    }
}

// Add Task Button
addTaskBtn.addEventListener("click", function() {

    let task = taskInput.value.trim();

    if (task === "") {
        alert("Please enter a task");
        return;
    }

    let priority = taskPriority.value;
let dueDate = taskDueDate.value;

fetch(API_URL, {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({
        title: task,
        priority: priority,
        dueDate: dueDate
    })
})
.then(response => response.json())
.then(data => {
    loadTasksFromBackend();
})
.catch(error => console.log(error));

taskInput.value = "";
taskDueDate.value = "";

    saveTasks();

});
// Filter Change Event
taskFilter.addEventListener("change", function() {
    filterTasks();
});
// Search Task Event
searchTask.addEventListener("input", function() {
    filterTasks();
});

// Load Tasks
window.addEventListener("load", function() {
    loadTasksFromBackend();
});