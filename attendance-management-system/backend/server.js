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

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT, roll_number TEXT UNIQUE, department TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER, date TEXT, status TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id),
      UNIQUE(student_id, date)
    )`);
});

// Students CRUD
app.post("/api/students", (req, res) => {
    const { name, rollNumber, department } = req.body;
    db.run("INSERT INTO students (name, roll_number, department) VALUES (?, ?, ?)",
        [name, rollNumber, department], function (err) {
            if (err) res.status(400).json({ error: err.message.includes('UNIQUE') ? 'Roll number exists' : err.message });
            else res.json({ id: this.lastID, name, rollNumber, department });
        });
});

app.get("/api/students", (req, res) => {
    const { search, department } = req.query;
    let sql = "SELECT * FROM students WHERE 1=1";
    const params = [];
    if (search) { sql += " AND (name LIKE ? OR roll_number LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    if (department) { sql += " AND department = ?"; params.push(department); }
    sql += " ORDER BY roll_number";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.put("/api/students/:id", (req, res) => {
    const { name, rollNumber, department } = req.body;
    db.run("UPDATE students SET name = ?, roll_number = ?, department = ? WHERE id = ?",
        [name, rollNumber, department, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: parseInt(req.params.id), name, rollNumber, department });
        });
});

app.delete("/api/students/:id", (req, res) => {
    db.run("DELETE FROM attendance WHERE student_id = ?", [req.params.id]);
    db.run("DELETE FROM students WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Deleted" });
    });
});

// Attendance
app.post("/api/attendance", (req, res) => {
    const { studentId, date, status } = req.body;
    db.run("INSERT OR REPLACE INTO attendance (student_id, date, status) VALUES (?, ?, ?)",
        [studentId, date, status], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, studentId, date, status });
        });
});

app.post("/api/attendance/bulk", (req, res) => {
    const { date, records } = req.body; // records = [{studentId, status}]
    const stmt = db.prepare("INSERT OR REPLACE INTO attendance (student_id, date, status) VALUES (?, ?, ?)");
    records.forEach(r => stmt.run(r.studentId, date, r.status));
    stmt.finalize();
    res.json({ message: "Attendance saved", count: records.length });
});

app.get("/api/attendance", (req, res) => {
    const { date, studentId, month } = req.query;
    let sql = `SELECT a.*, s.name, s.roll_number, s.department FROM attendance a 
               JOIN students s ON a.student_id = s.id WHERE 1=1`;
    const params = [];
    if (date) { sql += " AND a.date = ?"; params.push(date); }
    if (studentId) { sql += " AND a.student_id = ?"; params.push(studentId); }
    if (month) { sql += " AND a.date LIKE ?"; params.push(`${month}%`); }
    sql += " ORDER BY a.date DESC, s.roll_number";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Stats
app.get("/api/attendance/stats/:studentId", (req, res) => {
    db.all("SELECT status, COUNT(*) as count FROM attendance WHERE student_id = ? GROUP BY status",
        [req.params.studentId], (err, rows) => {
            if (err) res.status(500).json({ error: err.message });
            else {
                const stats = { Present: 0, Absent: 0, Late: 0 };
                rows.forEach(r => stats[r.status] = r.count);
                const total = stats.Present + stats.Absent + stats.Late;
                res.json({ ...stats, total, percentage: total ? ((stats.Present + stats.Late * 0.5) / total * 100).toFixed(1) : 0 });
            }
        });
});

app.listen(PORT, () => console.log(`Attendance Portal: http://localhost:${PORT}`));
