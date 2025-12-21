const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3008;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("feedback.db");

db.run(`CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_name TEXT, email TEXT, category TEXT,
  rating INTEGER, comments TEXT, status TEXT DEFAULT 'New',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/feedback", (req, res) => {
    const { userName, email, category, rating, comments } = req.body;
    db.run(`INSERT INTO feedback (user_name, email, category, rating, comments) VALUES (?, ?, ?, ?, ?)`,
        [userName, email || '', category || 'General', rating, comments], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, userName, email, category, rating, comments, status: 'New' });
        });
});

// READ with filters
app.get("/api/feedback", (req, res) => {
    const { rating, category, status, search } = req.query;
    let sql = "SELECT * FROM feedback WHERE 1=1";
    const params = [];
    if (rating) { sql += " AND rating = ?"; params.push(rating); }
    if (category) { sql += " AND category = ?"; params.push(category); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    if (search) { sql += " AND (user_name LIKE ? OR comments LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    sql += " ORDER BY created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Stats
app.get("/api/feedback/stats", (req, res) => {
    db.all("SELECT rating, COUNT(*) as count FROM feedback GROUP BY rating", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        db.get("SELECT AVG(rating) as avg FROM feedback", [], (err2, avgRow) => {
            if (err2) return res.status(500).json({ error: err2.message });
            res.json({ ratingDistribution: rows, averageRating: avgRow?.avg || 0 });
        });
    });
});

// UPDATE
app.put("/api/feedback/:id", (req, res) => {
    const { userName, email, category, rating, comments } = req.body;
    db.run(`UPDATE feedback SET user_name = ?, email = ?, category = ?, rating = ?, comments = ? WHERE id = ?`,
        [userName, email, category, rating, comments, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else if (this.changes === 0) res.status(404).json({ error: "Feedback not found" });
            else res.json({ id: parseInt(req.params.id), userName, email, category, rating, comments });
        });
});

// UPDATE status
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
        else if (this.changes === 0) res.status(404).json({ error: "Feedback not found" });
        else res.json({ message: "Feedback deleted" });
    });
});

app.listen(PORT, () => console.log(`Feedback System: http://localhost:${PORT}`));
