const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const db = new sqlite3.Database("todo.db");

db.run(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    task_number INTEGER,
    task_date TEXT,
    category TEXT,
    status TEXT DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// CREATE
app.post("/add-task", (req, res) => {
  const { title, taskNumber, taskDate, category, status = 'Pending' } = req.body;
  db.run(
    `INSERT INTO tasks (title, task_number, task_date, category, status) VALUES (?, ?, ?, ?, ?)`,
    [title, taskNumber, taskDate, category, status],
    function (err) {
      if (err) res.status(500).json({ error: err.message });
      else res.json({ id: this.lastID, title, taskNumber, taskDate, category, status });
    }
  );
});

// READ with filters
app.get("/tasks", (req, res) => {
  const { category, status, search } = req.query;
  let sql = "SELECT * FROM tasks WHERE 1=1";
  const params = [];

  if (category) { sql += " AND category = ?"; params.push(category); }
  if (status) { sql += " AND status = ?"; params.push(status); }
  if (search) { sql += " AND title LIKE ?"; params.push(`%${search}%`); }

  sql += " ORDER BY task_date DESC";

  db.all(sql, params, (err, rows) => {
    if (err) res.status(500).json({ error: err.message });
    else res.json(rows);
  });
});

// UPDATE
app.put("/tasks/:id", (req, res) => {
  const { title, taskNumber, taskDate, category, status } = req.body;
  db.run(
    `UPDATE tasks SET title = ?, task_number = ?, task_date = ?, category = ?, status = ? WHERE id = ?`,
    [title, taskNumber, taskDate, category, status, req.params.id],
    function (err) {
      if (err) res.status(500).json({ error: err.message });
      else if (this.changes === 0) res.status(404).json({ error: "Task not found" });
      else res.json({ id: parseInt(req.params.id), title, taskNumber, taskDate, category, status });
    }
  );
});

// DELETE
app.delete("/tasks/:id", (req, res) => {
  db.run("DELETE FROM tasks WHERE id = ?", [req.params.id], function (err) {
    if (err) res.status(500).json({ error: err.message });
    else if (this.changes === 0) res.status(404).json({ error: "Task not found" });
    else res.json({ message: "Task deleted" });
  });
});

// Toggle status
app.patch("/tasks/:id/status", (req, res) => {
  const { status } = req.body;
  db.run("UPDATE tasks SET status = ? WHERE id = ?", [status, req.params.id], function (err) {
    if (err) res.status(500).json({ error: err.message });
    else res.json({ id: parseInt(req.params.id), status });
  });
});

app.listen(PORT, () => console.log(`Todo App: http://localhost:${PORT}`));
