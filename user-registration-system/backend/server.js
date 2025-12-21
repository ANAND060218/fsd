const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcrypt");

const app = express();
const PORT = 3002;
const SALT_ROUNDS = 10;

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

// CREATE - Register new user with hashed password
app.post("/api/users", async (req, res) => {
    const { name, email, password, role } = req.body;

    if (!email.includes("@")) {
        return res.status(400).json({ error: "Invalid email format" });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        db.run(
            `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            [name, email, hashedPassword, role],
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
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// READ - Get all users (passwords excluded)
app.get("/api/users", (req, res) => {
    const { search, role } = req.query;
    let sql = "SELECT id, name, email, role, created_at FROM users WHERE 1=1";
    const params = [];

    if (search) {
        sql += " AND (name LIKE ? OR email LIKE ?)";
        params.push(`%${search}%`, `%${search}%`);
    }
    if (role) {
        sql += " AND role = ?";
        params.push(role);
    }
    sql += " ORDER BY created_at DESC";

    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// READ - Get single user
app.get("/api/users/:id", (req, res) => {
    db.get("SELECT id, name, email, role, created_at FROM users WHERE id = ?", [req.params.id], (err, row) => {
        if (err) res.status(500).json({ error: err.message });
        else if (!row) res.status(404).json({ error: "User not found" });
        else res.json(row);
    });
});

// UPDATE - Update user
app.put("/api/users/:id", async (req, res) => {
    const { name, email, password, role } = req.body;
    const { id } = req.params;

    try {
        let sql, params;
        if (password && password.length >= 6) {
            const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
            sql = "UPDATE users SET name = ?, email = ?, password = ?, role = ? WHERE id = ?";
            params = [name, email, hashedPassword, role, id];
        } else {
            sql = "UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?";
            params = [name, email, role, id];
        }

        db.run(sql, params, function (err) {
            if (err) {
                if (err.message.includes("UNIQUE constraint")) {
                    res.status(400).json({ error: "Email already exists" });
                } else {
                    res.status(500).json({ error: err.message });
                }
            } else if (this.changes === 0) {
                res.status(404).json({ error: "User not found" });
            } else {
                res.json({ id: parseInt(id), name, email, role });
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE - Delete user
app.delete("/api/users/:id", (req, res) => {
    db.run("DELETE FROM users WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else if (this.changes === 0) res.status(404).json({ error: "User not found" });
        else res.json({ message: "User deleted successfully" });
    });
});

app.listen(PORT, () => {
    console.log(`User Registration Server running at http://localhost:${PORT}`);
});
