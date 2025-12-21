const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3005;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("students.db");

db.run(`CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT, roll_number INTEGER UNIQUE, department TEXT, admission_date TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/students", (req, res) => {
    const { name, rollNumber, department, admissionDate } = req.body;
    db.run(`INSERT INTO students (name, roll_number, department, admission_date) VALUES (?, ?, ?, ?)`,
        [name, rollNumber, department, admissionDate], function (err) {
            if (err) {
                if (err.message.includes("UNIQUE constraint")) res.status(400).json({ error: "Roll number already exists" });
                else res.status(500).json({ error: err.message });
            } else res.json({ id: this.lastID, name, rollNumber, department, admissionDate });
        });
});

// READ with filters
app.get("/api/students", (req, res) => {
    const { department, search } = req.query;
    let sql = "SELECT * FROM students WHERE 1=1";
    const params = [];
    if (department) { sql += " AND department = ?"; params.push(department); }
    if (search) { sql += " AND (name LIKE ? OR roll_number LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    sql += " ORDER BY roll_number ASC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// UPDATE
app.put("/api/students/:id", (req, res) => {
    const { name, rollNumber, department, admissionDate } = req.body;
    db.run(`UPDATE students SET name = ?, roll_number = ?, department = ?, admission_date = ? WHERE id = ?`,
        [name, rollNumber, department, admissionDate, req.params.id], function (err) {
            if (err) {
                if (err.message.includes("UNIQUE constraint")) res.status(400).json({ error: "Roll number already exists" });
                else res.status(500).json({ error: err.message });
            } else if (this.changes === 0) res.status(404).json({ error: "Student not found" });
            else res.json({ id: parseInt(req.params.id), name, rollNumber, department, admissionDate });
        });
});

// DELETE
app.delete("/api/students/:id", (req, res) => {
    db.run("DELETE FROM students WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else if (this.changes === 0) res.status(404).json({ error: "Student not found" });
        else res.json({ message: "Student deleted" });
    });
});

app.listen(PORT, () => console.log(`Student Management: http://localhost:${PORT}`));
