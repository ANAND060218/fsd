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

db.run(`
  CREATE TABLE IF NOT EXISTS leave_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_name TEXT,
    leave_type TEXT,
    from_date TEXT,
    to_date TEXT,
    status TEXT DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

app.post("/api/leaves", (req, res) => {
    const { employeeName, leaveType, fromDate, toDate } = req.body;

    // Calculate number of days
    const start = new Date(fromDate);
    const end = new Date(toDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    if (days < 1) {
        return res.status(400).json({ error: "End date must be after start date" });
    }

    db.run(
        `INSERT INTO leave_requests (employee_name, leave_type, from_date, to_date) VALUES (?, ?, ?, ?)`,
        [employeeName, leaveType, fromDate, toDate],
        function (err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json({ id: this.lastID, employeeName, leaveType, fromDate, toDate, days, status: 'Pending' });
            }
        }
    );
});

app.get("/api/leaves", (req, res) => {
    db.all("SELECT * FROM leave_requests ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Leave Management Server running at http://localhost:${PORT}`);
});
