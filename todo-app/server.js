const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3001;

// Enable CORS for React dev server
app.use(cors());

// Middleware
app.use(express.json());
app.use(express.static("public"));

// Database
const db = new sqlite3.Database("todo.db");

// Create table
db.run(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    task_number INTEGER,
    task_date TEXT,
    category TEXT
  )
`);

// API: Add task
app.post("/add-task", (req, res) => {
  const { title, taskNumber, taskDate, category } = req.body;

  db.run(
    `INSERT INTO tasks (title, task_number, task_date, category)
     VALUES (?, ?, ?, ?)`,
    [title, taskNumber, taskDate, category],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({
          id: this.lastID,
          title,
          taskNumber,
          taskDate,
          category
        });
      }
    }
  );
});

// API: Get all tasks
app.get("/tasks", (req, res) => {
  db.all("SELECT * FROM tasks", [], (err, rows) => {
    if (err) res.status(500).json({ error: err.message });
    else res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
