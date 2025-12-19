const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3013;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("exams.db");

db.run(`CREATE TABLE IF NOT EXISTS registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_name TEXT, roll_number TEXT UNIQUE, subject TEXT, exam_date TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/registrations", (req, res) => {
    const { studentName, rollNumber, subject, examDate } = req.body;
    db.run(`INSERT INTO registrations (student_name, roll_number, subject, exam_date) VALUES (?, ?, ?, ?)`,
        [studentName, rollNumber, subject, examDate], function (err) {
            if (err) {
                if (err.message.includes("UNIQUE")) res.status(400).json({ error: "Roll number already registered" });
                else res.status(500).json({ error: err.message });
            } else res.json({ id: this.lastID, studentName, rollNumber, subject, examDate });
        });
});

app.get("/api/registrations", (req, res) => {
    db.all("SELECT * FROM registrations ORDER BY exam_date", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Exam Registration Server: http://localhost:${PORT}`));
