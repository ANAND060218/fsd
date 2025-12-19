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
  user_name TEXT, department TEXT, rating INTEGER, comments TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/feedback", (req, res) => {
    const { userName, department, rating, comments } = req.body;
    db.run(`INSERT INTO feedback (user_name, department, rating, comments) VALUES (?, ?, ?, ?)`,
        [userName, department, rating, comments], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, userName, department, rating, comments });
        });
});

app.get("/api/feedback", (req, res) => {
    db.all("SELECT * FROM feedback ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`College Feedback: http://localhost:${PORT}`));
