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

db.run(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    roll_number INTEGER UNIQUE,
    department TEXT,
    admission_date TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

app.post("/api/students", (req, res) => {
    const { name, rollNumber, department, admissionDate } = req.body;

    db.run(
        `INSERT INTO students (name, roll_number, department, admission_date) VALUES (?, ?, ?, ?)`,
        [name, rollNumber, department, admissionDate],
        function (err) {
            if (err) {
                if (err.message.includes("UNIQUE constraint")) {
                    res.status(400).json({ error: "Roll number already exists" });
                } else {
                    res.status(500).json({ error: err.message });
                }
            } else {
                res.json({ id: this.lastID, name, rollNumber, department, admissionDate });
            }
        }
    );
});

app.get("/api/students", (req, res) => {
    db.all("SELECT * FROM students ORDER BY roll_number ASC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Student Management Server running at http://localhost:${PORT}`);
});
