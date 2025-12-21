const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3023;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("college_feedback.db");

db.run(`CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_name TEXT, roll_number TEXT, department TEXT, semester INTEGER,
  faculty_name TEXT, subject TEXT, rating INTEGER, comments TEXT,
  status TEXT DEFAULT 'New',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/feedback", (req, res) => {
    const { studentName, rollNumber, department, semester, facultyName, subject, rating, comments } = req.body;
    db.run(`INSERT INTO feedback (student_name, roll_number, department, semester, faculty_name, subject, rating, comments) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [studentName, rollNumber, department, semester, facultyName, subject, rating, comments], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, studentName, rollNumber, department, semester, facultyName, subject, rating, comments, status: 'New' });
        });
});

// READ with filters
app.get("/api/feedback", (req, res) => {
    const { department, facultyName, minRating, status, search } = req.query;
    let sql = "SELECT * FROM feedback WHERE 1=1";
    const params = [];
    if (department) { sql += " AND department = ?"; params.push(department); }
    if (facultyName) { sql += " AND faculty_name = ?"; params.push(facultyName); }
    if (minRating) { sql += " AND rating >= ?"; params.push(minRating); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    if (search) { sql += " AND (student_name LIKE ? OR faculty_name LIKE ? OR subject LIKE ?)"; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    sql += " ORDER BY created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Stats
app.get("/api/feedback/stats", (req, res) => {
    db.all("SELECT faculty_name, subject, AVG(rating) as avgRating, COUNT(*) as count FROM feedback GROUP BY faculty_name, subject ORDER BY avgRating DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// UPDATE
app.put("/api/feedback/:id", (req, res) => {
    const { studentName, rollNumber, department, semester, facultyName, subject, rating, comments } = req.body;
    db.run(`UPDATE feedback SET student_name = ?, roll_number = ?, department = ?, semester = ?, faculty_name = ?, subject = ?, rating = ?, comments = ? WHERE id = ?`,
        [studentName, rollNumber, department, semester, facultyName, subject, rating, comments, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: parseInt(req.params.id), studentName, rollNumber, department, semester, facultyName, subject, rating, comments });
        });
});

// Update status
app.patch("/api/feedback/:id/status", (req, res) => {
    const { status } = req.body;
    db.run("UPDATE feedback SET status = ? WHERE id = ?", [status, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), status });
    });
});

// DELETE
app.delete("/api/feedback/:id", (req, res) => {
    db.run("DELETE FROM feedback WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Feedback deleted" });
    });
});

app.listen(PORT, () => console.log(`College Feedback: http://localhost:${PORT}`));
