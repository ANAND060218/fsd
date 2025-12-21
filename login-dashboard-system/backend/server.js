const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcrypt");

const app = express();
const PORT = 3003;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("auth.db");

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE, password TEXT, name TEXT, role TEXT DEFAULT 'User',
      status TEXT DEFAULT 'Active', last_login TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    // Create default admin (password: admin123)
    db.get("SELECT id FROM users WHERE email = 'admin@example.com'", (err, row) => {
        if (!row) {
            bcrypt.hash('admin123', 10, (e, hash) => {
                db.run("INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)", ['admin@example.com', hash, 'Admin User', 'Admin']);
            });
        }
    });
});

// Register
app.post("/api/register", async (req, res) => {
    const { email, password, name } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        db.run("INSERT INTO users (email, password, name) VALUES (?, ?, ?)", [email, hashedPassword, name], function (err) {
            if (err) return res.status(400).json({ error: err.message.includes('UNIQUE') ? 'Email already exists' : err.message });
            res.json({ id: this.lastID, email, name, role: 'User' });
        });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Login
app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(401).json({ error: "Invalid email or password" });
        if (user.status === 'Inactive') return res.status(403).json({ error: "Account is deactivated" });
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ error: "Invalid email or password" });
        db.run("UPDATE users SET last_login = datetime('now') WHERE id = ?", [user.id]);
        res.json({ success: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    });
});

// Get users (admin only)
app.get("/api/users", (req, res) => {
    const { search, role, status } = req.query;
    let sql = "SELECT id, email, name, role, status, last_login, created_at FROM users WHERE 1=1";
    const params = [];
    if (search) { sql += " AND (name LIKE ? OR email LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    if (role) { sql += " AND role = ?"; params.push(role); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    sql += " ORDER BY created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Update user
app.put("/api/users/:id", async (req, res) => {
    const { name, email, role, password } = req.body;
    let sql = "UPDATE users SET name = ?, email = ?, role = ?";
    const params = [name, email, role];
    if (password) {
        const hashed = await bcrypt.hash(password, 10);
        sql += ", password = ?";
        params.push(hashed);
    }
    sql += " WHERE id = ?";
    params.push(req.params.id);
    db.run(sql, params, function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), name, email, role });
    });
});

// Update status
app.patch("/api/users/:id/status", (req, res) => {
    const { status } = req.body;
    db.run("UPDATE users SET status = ? WHERE id = ?", [status, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), status });
    });
});

// Delete user
app.delete("/api/users/:id", (req, res) => {
    db.run("DELETE FROM users WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "User deleted" });
    });
});

app.listen(PORT, () => console.log(`Login Dashboard: http://localhost:${PORT}\nDefault: admin@example.com / admin123`));
