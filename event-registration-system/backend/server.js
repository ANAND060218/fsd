const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3006;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("events.db");

db.run(`
  CREATE TABLE IF NOT EXISTS participants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    event_name TEXT,
    email TEXT,
    phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

app.post("/api/participants", (req, res) => {
    const { name, eventName, email, phone } = req.body;

    db.run(
        `INSERT INTO participants (name, event_name, email, phone) VALUES (?, ?, ?, ?)`,
        [name, eventName, email, phone],
        function (err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json({ id: this.lastID, name, eventName, email, phone });
            }
        }
    );
});

app.get("/api/participants", (req, res) => {
    db.all("SELECT * FROM participants ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Event Registration Server running at http://localhost:${PORT}`);
});
