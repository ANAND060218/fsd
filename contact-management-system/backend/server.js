const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3022;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("contacts.db");

db.run(`CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT, phone TEXT, email TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/contacts", (req, res) => {
    const { name, phone, email } = req.body;
    db.run(`INSERT INTO contacts (name, phone, email) VALUES (?, ?, ?)`,
        [name, phone, email], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, name, phone, email });
        });
});

app.get("/api/contacts", (req, res) => {
    db.all("SELECT * FROM contacts ORDER BY name", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Contact Manager: http://localhost:${PORT}`));
