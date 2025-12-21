const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3013;
const EXAM_FEE = 500;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("exams.db");

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS exams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT, subject TEXT, exam_date TEXT, exam_time TEXT, venue TEXT, fee REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_name TEXT, roll_number TEXT, email TEXT, phone TEXT,
      exam_id INTEGER, payment_status TEXT DEFAULT 'Pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (exam_id) REFERENCES exams(id)
    )`);
});

// Exams CRUD
app.post("/api/exams", (req, res) => {
    const { name, subject, examDate, examTime, venue, fee } = req.body;
    db.run("INSERT INTO exams (name, subject, exam_date, exam_time, venue, fee) VALUES (?, ?, ?, ?, ?, ?)",
        [name, subject, examDate, examTime, venue, fee || EXAM_FEE], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, name, subject, examDate, examTime, venue, fee });
        });
});

app.get("/api/exams", (req, res) => {
    const { subject, upcoming, search } = req.query;
    let sql = `SELECT e.*, (SELECT COUNT(*) FROM registrations WHERE exam_id = e.id) as registered FROM exams e WHERE 1=1`;
    const params = [];
    if (subject) { sql += " AND subject = ?"; params.push(subject); }
    if (upcoming === 'true') { sql += " AND exam_date >= date('now')"; }
    if (search) { sql += " AND (name LIKE ? OR subject LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    sql += " ORDER BY exam_date";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.put("/api/exams/:id", (req, res) => {
    const { name, subject, examDate, examTime, venue, fee } = req.body;
    db.run("UPDATE exams SET name = ?, subject = ?, exam_date = ?, exam_time = ?, venue = ?, fee = ? WHERE id = ?",
        [name, subject, examDate, examTime, venue, fee, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: parseInt(req.params.id), name, subject, examDate, examTime, venue, fee });
        });
});

app.delete("/api/exams/:id", (req, res) => {
    db.run("DELETE FROM registrations WHERE exam_id = ?", [req.params.id]);
    db.run("DELETE FROM exams WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Exam deleted" });
    });
});

// Registrations
app.post("/api/registrations", (req, res) => {
    const { studentName, rollNumber, email, phone, examId } = req.body;
    db.get("SELECT id FROM registrations WHERE roll_number = ? AND exam_id = ?", [rollNumber, examId], (err, row) => {
        if (row) return res.status(400).json({ error: "Already registered for this exam" });
        db.run("INSERT INTO registrations (student_name, roll_number, email, phone, exam_id) VALUES (?, ?, ?, ?, ?)",
            [studentName, rollNumber, email, phone, examId], function (err) {
                if (err) res.status(500).json({ error: err.message });
                else res.json({ id: this.lastID, studentName, rollNumber, email, phone, examId, paymentStatus: 'Pending' });
            });
    });
});

app.get("/api/registrations", (req, res) => {
    const { examId, rollNumber, search, paymentStatus } = req.query;
    let sql = `SELECT r.*, e.name as exam_name, e.subject, e.exam_date FROM registrations r JOIN exams e ON r.exam_id = e.id WHERE 1=1`;
    const params = [];
    if (examId) { sql += " AND r.exam_id = ?"; params.push(examId); }
    if (rollNumber) { sql += " AND r.roll_number = ?"; params.push(rollNumber); }
    if (search) { sql += " AND (r.student_name LIKE ? OR r.roll_number LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    if (paymentStatus) { sql += " AND r.payment_status = ?"; params.push(paymentStatus); }
    sql += " ORDER BY r.created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.patch("/api/registrations/:id/payment", (req, res) => {
    const { paymentStatus } = req.body;
    db.run("UPDATE registrations SET payment_status = ? WHERE id = ?", [paymentStatus, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), paymentStatus });
    });
});

app.delete("/api/registrations/:id", (req, res) => {
    db.run("DELETE FROM registrations WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Registration cancelled" });
    });
});

app.listen(PORT, () => console.log(`Exam Registration: http://localhost:${PORT}`));
