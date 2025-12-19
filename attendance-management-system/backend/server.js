const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3014;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("attendance.db");

db.run(`CREATE TABLE IF NOT EXISTS attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_name TEXT, roll_number TEXT, date TEXT, status TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/attendance", (req, res) => {
    const { studentName, rollNumber, date, status } = req.body;
    db.run(`INSERT INTO attendance (student_name, roll_number, date, status) VALUES (?, ?, ?, ?)`,
        [studentName, rollNumber, date, status], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, studentName, rollNumber, date, status });
        });
});

app.get("/api/attendance", (req, res) => {
    db.all("SELECT * FROM attendance ORDER BY date DESC, roll_number", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Attendance Portal: http://localhost:${PORT}`));
