const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3004;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("products.db");

db.run(`CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT, price REAL, category TEXT, stock INTEGER DEFAULT 0,
  description TEXT, status TEXT DEFAULT 'Active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/products", (req, res) => {
    const { name, price, category, stock, description } = req.body;
    db.run(`INSERT INTO products (name, price, category, stock, description) VALUES (?, ?, ?, ?, ?)`,
        [name, price, category, stock || 0, description || ''], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, name, price, category, stock, description, status: 'Active' });
        });
});

// READ with filters
app.get("/api/products", (req, res) => {
    const { category, status, inStock, search, minPrice, maxPrice } = req.query;
    let sql = "SELECT * FROM products WHERE 1=1";
    const params = [];
    if (category) { sql += " AND category = ?"; params.push(category); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    if (inStock === 'true') { sql += " AND stock > 0"; }
    if (search) { sql += " AND (name LIKE ? OR description LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    if (minPrice) { sql += " AND price >= ?"; params.push(minPrice); }
    if (maxPrice) { sql += " AND price <= ?"; params.push(maxPrice); }
    sql += " ORDER BY created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Stats
app.get("/api/products/stats", (req, res) => {
    db.get("SELECT COUNT(*) as total, SUM(price * stock) as totalValue, SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) as outOfStock FROM products WHERE status = 'Active'", [], (err, row) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(row);
    });
});

// UPDATE
app.put("/api/products/:id", (req, res) => {
    const { name, price, category, stock, description } = req.body;
    db.run(`UPDATE products SET name = ?, price = ?, category = ?, stock = ?, description = ? WHERE id = ?`,
        [name, price, category, stock, description, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else if (this.changes === 0) res.status(404).json({ error: "Product not found" });
            else res.json({ id: parseInt(req.params.id), name, price, category, stock, description });
        });
});

// Update status
app.patch("/api/products/:id/status", (req, res) => {
    const { status } = req.body;
    db.run("UPDATE products SET status = ? WHERE id = ?", [status, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), status });
    });
});

// DELETE
app.delete("/api/products/:id", (req, res) => {
    db.run("DELETE FROM products WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else if (this.changes === 0) res.status(404).json({ error: "Product not found" });
        else res.json({ message: "Product deleted" });
    });
});

app.listen(PORT, () => console.log(`Product Management: http://localhost:${PORT}`));
