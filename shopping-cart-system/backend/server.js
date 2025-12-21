const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3009;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("cart.db");

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, price REAL, category TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS cart (id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER, product_name TEXT, price REAL, quantity INTEGER, total REAL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);

    db.get("SELECT COUNT(*) as count FROM products", [], (err, row) => {
        if (!err && row.count === 0) {
            const products = [
                ['iPhone 15 Pro', 999.99, 'Electronics'], ['MacBook Air M3', 1299.99, 'Electronics'],
                ['AirPods Pro', 249.99, 'Electronics'], ['Nike Air Max', 179.99, 'Clothing'],
                ['Levi\'s Jeans', 89.99, 'Clothing'], ['Sony WH-1000XM5', 349.99, 'Electronics'],
                ['Samsung 4K TV', 799.99, 'Electronics'], ['Office Chair', 299.99, 'Furniture'],
                ['Standing Desk', 499.99, 'Furniture'], ['Coffee Maker', 129.99, 'Appliances']
            ];
            const stmt = db.prepare("INSERT INTO products (name, price, category) VALUES (?, ?, ?)");
            products.forEach(p => stmt.run(p));
            stmt.finalize();
        }
    });
});

// Get products with search
app.get("/api/products", (req, res) => {
    const { search, category } = req.query;
    let sql = "SELECT * FROM products WHERE 1=1";
    const params = [];
    if (search) { sql += " AND name LIKE ?"; params.push(`%${search}%`); }
    if (category) { sql += " AND category = ?"; params.push(category); }
    sql += " ORDER BY category, name";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Get cart with total
app.get("/api/cart", (req, res) => {
    db.all("SELECT * FROM cart ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else {
            const grandTotal = rows.reduce((sum, item) => sum + item.total, 0);
            res.json({ items: rows, grandTotal });
        }
    });
});

// Add to cart
app.post("/api/cart", (req, res) => {
    const { productId, productName, price, quantity } = req.body;
    const total = price * quantity;
    db.run(`INSERT INTO cart (product_id, product_name, price, quantity, total) VALUES (?, ?, ?, ?, ?)`,
        [productId, productName, price, quantity, total], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, productId, productName, price, quantity, total });
        });
});

// Update quantity
app.put("/api/cart/:id", (req, res) => {
    const { quantity, price } = req.body;
    const total = price * quantity;
    db.run("UPDATE cart SET quantity = ?, total = ? WHERE id = ?", [quantity, total, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), quantity, total });
    });
});

// Remove from cart
app.delete("/api/cart/:id", (req, res) => {
    db.run(`DELETE FROM cart WHERE id = ?`, [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ success: true });
    });
});

// Clear cart
app.delete("/api/cart", (req, res) => {
    db.run(`DELETE FROM cart`, function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ success: true });
    });
});

app.listen(PORT, () => console.log(`Shopping Cart: http://localhost:${PORT}`));
