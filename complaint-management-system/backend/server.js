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
  user_name TEXT, category TEXT, description TEXT, date TEXT, status TEXT DEFAULT 'Pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/complaints", (req, res) => {
    const { userName, category, description, date } = req.body;
    db.run(`INSERT INTO complaints (user_name, category, description, date) VALUES (?, ?, ?, ?)`,
        [userName, category, description, date], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, userName, category, description, date, status: 'Pending' });
        });
});

app.get("/api/complaints", (req, res) => {
    db.all("SELECT * FROM complaints ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Complaint Management: http://localhost:${PORT}`));
