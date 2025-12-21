const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3017;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("complaints.db");

db.run(`CREATE TABLE IF NOT EXISTS complaints (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_name TEXT, email TEXT, phone TEXT,
  category TEXT, priority TEXT DEFAULT 'Medium',
  subject TEXT, description TEXT,
  status TEXT DEFAULT 'Open', resolution TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/complaints", (req, res) => {
    const { userName, email, phone, category, priority, subject, description } = req.body;
    db.run(`INSERT INTO complaints (user_name, email, phone, category, priority, subject, description) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userName, email, phone, category, priority || 'Medium', subject, description], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, userName, email, phone, category, priority, subject, description, status: 'Open' });
        });
});

// READ with filters
app.get("/api/complaints", (req, res) => {
    const { category, status, priority, search } = req.query;
    let sql = "SELECT * FROM complaints WHERE 1=1";
    const params = [];
    if (category) { sql += " AND category = ?"; params.push(category); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    if (priority) { sql += " AND priority = ?"; params.push(priority); }
    if (search) { sql += " AND (user_name LIKE ? OR subject LIKE ? OR description LIKE ?)"; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    sql += " ORDER BY CASE priority WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 ELSE 3 END, created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Stats
app.get("/api/complaints/stats", (req, res) => {
    db.all("SELECT status, COUNT(*) as count FROM complaints GROUP BY status", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// UPDATE
app.put("/api/complaints/:id", (req, res) => {
    const { userName, email, phone, category, priority, subject, description } = req.body;
    db.run(`UPDATE complaints SET user_name = ?, email = ?, phone = ?, category = ?, priority = ?, subject = ?, description = ? WHERE id = ?`,
        [userName, email, phone, category, priority, subject, description, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: parseInt(req.params.id), userName, email, phone, category, priority, subject, description });
        });
});

// Update status with resolution
app.patch("/api/complaints/:id/status", (req, res) => {
    const { status, resolution } = req.body;
    db.run("UPDATE complaints SET status = ?, resolution = ? WHERE id = ?", [status, resolution || '', req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), status, resolution });
    });
});

// DELETE
app.delete("/api/complaints/:id", (req, res) => {
    db.run("DELETE FROM complaints WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Complaint deleted" });
    });
});

app.listen(PORT, () => console.log(`Complaint Management: http://localhost:${PORT}`));
