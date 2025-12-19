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
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/applications", (req, res) => {
    const { applicantName, email, jobRole, experience } = req.body;
    db.run(`INSERT INTO applications (applicant_name, email, job_role, experience) VALUES (?, ?, ?, ?)`,
        [applicantName, email, jobRole, experience], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, applicantName, email, jobRole, experience });
        });
});

app.get("/api/applications", (req, res) => {
    db.all("SELECT * FROM applications ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Job Application Portal: http://localhost:${PORT}`));
