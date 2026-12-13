const express = require("express");
const cors = require("cors");
require("dotenv").config();
const db = require("./database");
const app = express();
console.log("SERVER FILE STARTED");
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Task Management Backend is Running!");
});
// Add New Task API
app.post("/tasks", (req, res) => {

    const { title, priority, dueDate } = req.body;

    if (!title) {
        return res.status(400).json({
            error: "Task title is required"
        });
    }

    const stmt = db.prepare(`
        INSERT INTO tasks (title, priority, dueDate)
        VALUES (?, ?, ?)
    `);

    const result = stmt.run(
        title,
        priority || "Medium",
        dueDate || null
    );

    res.status(201).json({
        message: "Task added successfully!",
        id: result.lastInsertRowid
    });

});
// Get All Tasks API
app.get("/tasks", (req, res) => {

    const tasks = db.prepare(
        "SELECT * FROM tasks ORDER BY id DESC"
    ).all();

    res.json(tasks);

});
// Update Task API
app.put("/tasks/:id", (req, res) => {

    const { title, priority, dueDate, completed } = req.body;

    const stmt = db.prepare(`
        UPDATE tasks
        SET title = ?, priority = ?, dueDate = ?, completed = ?
        WHERE id = ?
    `);

    const result = stmt.run(
        title,
        priority,
        dueDate || null,
        completed ? 1 : 0,
        req.params.id
    );

    if (result.changes === 0) {
        return res.status(404).json({
            error: "Task not found"
        });
    }

    res.json({
        message: "Task updated successfully!"
    });

});
// Delete Task API
app.delete("/tasks/:id", (req, res) => {

    const stmt = db.prepare(
        "DELETE FROM tasks WHERE id = ?"
    );

    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
        return res.status(404).json({
            error: "Task not found"
        });
    }

    res.json({
        message: "Task deleted successfully!"
    });

});
// Complete Task API
app.patch("/tasks/:id/complete", (req, res) => {

    const stmt = db.prepare(`
        UPDATE tasks
        SET completed = ?
        WHERE id = ?
    `);

    const result = stmt.run(
        req.body.completed ? 1 : 0,
        req.params.id
    );

    if (result.changes === 0) {
        return res.status(404).json({
            error: "Task not found"
        });
    }

    res.json({
        message: "Task status updated successfully!"
    });

});
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});