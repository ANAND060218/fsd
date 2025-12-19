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

db.run(`CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT, food_item TEXT, quantity INTEGER, price REAL, total REAL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// Food menu with prices
const menu = {
    'Burger': 8.99, 'Pizza': 12.99, 'Pasta': 10.99, 'Salad': 7.99,
    'Sandwich': 6.99, 'Fries': 3.99, 'Chicken Wings': 9.99, 'Tacos': 8.49
};

app.get("/api/menu", (req, res) => res.json(menu));

app.post("/api/orders", (req, res) => {
    const { customerName, foodItem, quantity } = req.body;
    const price = menu[foodItem];
    const total = price * quantity;
    db.run(`INSERT INTO orders (customer_name, food_item, quantity, price, total) VALUES (?, ?, ?, ?, ?)`,
        [customerName, foodItem, quantity, price, total], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, customerName, foodItem, quantity, price, total });
        });
});

app.get("/api/orders", (req, res) => {
    db.all("SELECT * FROM orders ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Food Ordering: http://localhost:${PORT}`));
