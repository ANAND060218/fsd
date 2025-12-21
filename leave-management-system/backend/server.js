const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3007;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("leaves.db");

db.run(`CREATE TABLE IF NOT EXISTS leave_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_name TEXT, leave_type TEXT, from_date TEXT, to_date TEXT,
  status TEXT DEFAULT 'Pending', created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/leaves", (req, res) => {
    const { employeeName, leaveType, fromDate, toDate } = req.body;
    const days = Math.ceil((new Date(toDate) - new Date(fromDate)) / (1000 * 60 * 60 * 24)) + 1;
    if (days < 1) return res.status(400).json({ error: "End date must be after start date" });

    db.run(`INSERT INTO leave_requests (employee_name, leave_type, from_date, to_date) VALUES (?, ?, ?, ?)`,
        [employeeName, leaveType, fromDate, toDate], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, employeeName, leaveType, fromDate, toDate, status: 'Pending' });
        });
});

// READ with filters
app.get("/api/leaves", (req, res) => {
    const { status, type, search } = req.query;
    let sql = "SELECT * FROM leave_requests WHERE 1=1";
    const params = [];
    if (status) { sql += " AND status = ?"; params.push(status); }
    if (type) { sql += " AND leave_type = ?"; params.push(type); }
    if (search) { sql += " AND employee_name LIKE ?"; params.push(`%${search}%`); }
    sql += " ORDER BY created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// UPDATE
app.put("/api/leaves/:id", (req, res) => {
    const { employeeName, leaveType, fromDate, toDate, status } = req.body;
    db.run(`UPDATE leave_requests SET employee_name = ?, leave_type = ?, from_date = ?, to_date = ?, status = ? WHERE id = ?`,
        [employeeName, leaveType, fromDate, toDate, status, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else if (this.changes === 0) res.status(404).json({ error: "Leave not found" });
            else res.json({ id: parseInt(req.params.id), employeeName, leaveType, fromDate, toDate, status });
        });
});

// UPDATE STATUS (approve/reject)
app.patch("/api/leaves/:id/status", (req, res) => {
    const { status } = req.body;
    db.run("UPDATE leave_requests SET status = ? WHERE id = ?", [status, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), status });
    });
});

// DELETE
app.delete("/api/leaves/:id", (req, res) => {
    db.run("DELETE FROM leave_requests WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else if (this.changes === 0) res.status(404).json({ error: "Leave not found" });
        else res.json({ message: "Leave deleted" });
    });
});

app.listen(PORT, () => console.log(`Leave Management: http://localhost:${PORT}`));
