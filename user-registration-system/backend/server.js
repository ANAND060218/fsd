const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("users.db");

db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

app.post("/api/register", (req, res) => {
    const { name, email, password, role } = req.body;

    // Validation
    if (!email.includes("@")) {
        return res.status(400).json({ error: "Invalid email format" });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    db.run(
        `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
        [name, email, password, role],
        function (err) {
            if (err) {
                if (err.message.includes("UNIQUE constraint")) {
                    res.status(400).json({ error: "Email already exists" });
                } else {
                    res.status(500).json({ error: err.message });
                }
            } else {
                res.json({ id: this.lastID, name, email, role });
            }
        }
    );
});

app.get("/api/users", (req, res) => {
    db.all("SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`User Registration Server running at http://localhost:${PORT}`);
});
