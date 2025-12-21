const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3019;
const LOW_STOCK_THRESHOLD = 10;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("inventory.db");

db.run(`CREATE TABLE IF NOT EXISTS inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_name TEXT, quantity INTEGER, category TEXT, min_stock INTEGER DEFAULT 10,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/inventory", (req, res) => {
    const { itemName, quantity, category, minStock = 10 } = req.body;
    db.run(`INSERT INTO inventory (item_name, quantity, category, min_stock) VALUES (?, ?, ?, ?)`,
        [itemName, quantity, category, minStock], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, itemName, quantity, category, minStock, isLowStock: quantity <= minStock });
        });
});

// READ with filters
app.get("/api/inventory", (req, res) => {
    const { category, lowStock, search } = req.query;
    let sql = "SELECT * FROM inventory WHERE 1=1";
    const params = [];
    if (category) { sql += " AND category = ?"; params.push(category); }
    if (search) { sql += " AND item_name LIKE ?"; params.push(`%${search}%`); }
    sql += " ORDER BY category, item_name";

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const items = rows.map(r => ({ ...r, isLowStock: r.quantity <= (r.min_stock || 10) }));
        if (lowStock === 'true') res.json(items.filter(i => i.isLowStock));
        else res.json(items);
    });
});

// UPDATE
app.put("/api/inventory/:id", (req, res) => {
    const { itemName, quantity, category, minStock } = req.body;
    db.run(`UPDATE inventory SET item_name = ?, quantity = ?, category = ?, min_stock = ? WHERE id = ?`,
        [itemName, quantity, category, minStock || 10, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else if (this.changes === 0) res.status(404).json({ error: "Item not found" });
            else res.json({ id: parseInt(req.params.id), itemName, quantity, category, minStock, isLowStock: quantity <= (minStock || 10) });
        });
});

// UPDATE quantity only (for quick stock adjustment)
app.patch("/api/inventory/:id/stock", (req, res) => {
    const { adjustment } = req.body; // can be positive or negative
    db.run("UPDATE inventory SET quantity = quantity + ? WHERE id = ?", [adjustment, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), adjustment });
    });
});

// DELETE
app.delete("/api/inventory/:id", (req, res) => {
    db.run("DELETE FROM inventory WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else if (this.changes === 0) res.status(404).json({ error: "Item not found" });
        else res.json({ message: "Item deleted" });
    });
});

app.listen(PORT, () => console.log(`Inventory Manager: http://localhost:${PORT}`));
