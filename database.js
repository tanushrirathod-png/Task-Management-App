const Database = require("better-sqlite3");

const db = new Database("tasks.db");

// Create Tasks Table
db.prepare(`
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        priority TEXT DEFAULT 'Medium',
        dueDate TEXT,
        completed INTEGER DEFAULT 0
    )
`).run();

console.log("SQLite Database Connected Successfully!");

module.exports = db;