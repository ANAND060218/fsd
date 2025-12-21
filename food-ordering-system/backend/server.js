const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3020;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("orders.db");

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT, category TEXT, price REAL, description TEXT, available INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT, email TEXT, phone TEXT, address TEXT,
      items TEXT, subtotal REAL, tax REAL, total REAL,
      status TEXT DEFAULT 'Pending', payment_method TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    // Insert sample menu if empty
    db.get("SELECT COUNT(*) as c FROM menu_items", (err, row) => {
        if (row?.c === 0) {
            const items = [
                ['Burger', 'Main', 8.99, 'Juicy beef patty with cheese'],
                ['Pizza', 'Main', 12.99, 'Wood-fired margherita'],
                ['Pasta', 'Main', 10.99, 'Creamy alfredo pasta'],
                ['Caesar Salad', 'Sides', 7.99, 'Fresh romaine with dressing'],
                ['Fries', 'Sides', 3.99, 'Crispy golden fries'],
                ['Coke', 'Drinks', 2.49, 'Chilled soft drink'],
                ['Ice Cream', 'Desserts', 4.99, 'Vanilla sundae']
            ];
            items.forEach(i => db.run("INSERT INTO menu_items (name, category, price, description) VALUES (?, ?, ?, ?)", i));
        }
    });
});

// Menu
app.get("/api/menu", (req, res) => {
    const { category, available, search } = req.query;
    let sql = "SELECT * FROM menu_items WHERE 1=1";
    const params = [];
    if (category) { sql += " AND category = ?"; params.push(category); }
    if (available === 'true') { sql += " AND available = 1"; }
    if (search) { sql += " AND name LIKE ?"; params.push(`%${search}%`); }
    sql += " ORDER BY category, name";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.post("/api/menu", (req, res) => {
    const { name, category, price, description } = req.body;
    db.run("INSERT INTO menu_items (name, category, price, description) VALUES (?, ?, ?, ?)",
        [name, category, price, description || ''], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, name, category, price, description, available: 1 });
        });
});

app.put("/api/menu/:id", (req, res) => {
    const { name, category, price, description, available } = req.body;
    db.run("UPDATE menu_items SET name = ?, category = ?, price = ?, description = ?, available = ? WHERE id = ?",
        [name, category, price, description, available ? 1 : 0, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: parseInt(req.params.id), name, category, price, description, available });
        });
});

app.delete("/api/menu/:id", (req, res) => {
    db.run("DELETE FROM menu_items WHERE id = ?", [req.params.id], err => {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Deleted" });
    });
});

// Orders
app.post("/api/orders", (req, res) => {
    const { customerName, email, phone, address, items, paymentMethod } = req.body;
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    db.run("INSERT INTO orders (customer_name, email, phone, address, items, subtotal, tax, total, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [customerName, email, phone, address, JSON.stringify(items), subtotal, tax, total, paymentMethod], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, customerName, items, subtotal, tax, total, status: 'Pending' });
        });
});

app.get("/api/orders", (req, res) => {
    const { status, search } = req.query;
    let sql = "SELECT * FROM orders WHERE 1=1";
    const params = [];
    if (status) { sql += " AND status = ?"; params.push(status); }
    if (search) { sql += " AND (customer_name LIKE ? OR phone LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    sql += " ORDER BY created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows.map(r => ({ ...r, items: JSON.parse(r.items || '[]') })));
    });
});

app.patch("/api/orders/:id/status", (req, res) => {
    const { status } = req.body;
    db.run("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), status });
    });
});

app.delete("/api/orders/:id", (req, res) => {
    db.run("DELETE FROM orders WHERE id = ?", [req.params.id], err => {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Deleted" });
    });
});

app.listen(PORT, () => console.log(`Food Ordering: http://localhost:${PORT}`));
