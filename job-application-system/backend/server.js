const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3018;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("applications.db");

db.run(`CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  applicant_name TEXT, email TEXT, job_role TEXT, experience INTEGER,
  status TEXT DEFAULT 'Pending', notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/applications", (req, res) => {
    const { applicantName, email, jobRole, experience, notes } = req.body;
    db.run(`INSERT INTO applications (applicant_name, email, job_role, experience, notes) VALUES (?, ?, ?, ?, ?)`,
        [applicantName, email, jobRole, experience, notes || ''], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, applicantName, email, jobRole, experience, status: 'Pending', notes });
        });
});

// READ with filters
app.get("/api/applications", (req, res) => {
    const { status, jobRole, search } = req.query;
    let sql = "SELECT * FROM applications WHERE 1=1";
    const params = [];
    if (status) { sql += " AND status = ?"; params.push(status); }
    if (jobRole) { sql += " AND job_role = ?"; params.push(jobRole); }
    if (search) { sql += " AND (applicant_name LIKE ? OR email LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    sql += " ORDER BY created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// UPDATE
app.put("/api/applications/:id", (req, res) => {
    const { applicantName, email, jobRole, experience, notes } = req.body;
    db.run(`UPDATE applications SET applicant_name = ?, email = ?, job_role = ?, experience = ?, notes = ? WHERE id = ?`,
        [applicantName, email, jobRole, experience, notes, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else if (this.changes === 0) res.status(404).json({ error: "Application not found" });
            else res.json({ id: parseInt(req.params.id), applicantName, email, jobRole, experience, notes });
        });
});

// UPDATE status (workflow)
app.patch("/api/applications/:id/status", (req, res) => {
    const { status } = req.body;
    db.run("UPDATE applications SET status = ? WHERE id = ?", [status, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), status });
    });
});

// DELETE
app.delete("/api/applications/:id", (req, res) => {
    db.run("DELETE FROM applications WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else if (this.changes === 0) res.status(404).json({ error: "Application not found" });
        else res.json({ message: "Application deleted" });
    });
});

app.listen(PORT, () => console.log(`Job Application Portal: http://localhost:${PORT}`));
