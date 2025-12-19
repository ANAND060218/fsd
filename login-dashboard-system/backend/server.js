const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3003;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("auth.db");

// Create users table with sample data
db.serialize(() => {
    db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      name TEXT,
      role TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Insert sample users if not exists
    db.run(`INSERT OR IGNORE INTO users (email, password, name, role) VALUES ('admin@example.com', 'admin123', 'Admin User', 'Admin')`);
    db.run(`INSERT OR IGNORE INTO users (email, password, name, role) VALUES ('user@example.com', 'user123', 'Regular User', 'User')`);
});

app.post("/api/login", (req, res) => {
    const { email, password } = req.body;

    db.get(
        `SELECT id, email, name, role, created_at FROM users WHERE email = ? AND password = ?`,
        [email, password],
        (err, user) => {
            if (err) {
                res.status(500).json({ error: err.message });
            } else if (!user) {
                res.status(401).json({ error: "Invalid email or password" });
            } else {
                res.json({ success: true, user });
            }
        }
    );
});

app.get("/api/users", (req, res) => {
    db.all("SELECT id, email, name, role FROM users", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Login Dashboard Server running at http://localhost:${PORT}`);
    console.log("Sample credentials:");
    console.log("  Admin: admin@example.com / admin123");
    console.log("  User: user@example.com / user123");
});
