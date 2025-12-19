const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3019;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("inventory.db");

db.run(`CREATE TABLE IF NOT EXISTS inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_name TEXT, quantity INTEGER, category TEXT, added_date TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/inventory", (req, res) => {
    const { itemName, quantity, category, addedDate } = req.body;
    db.run(`INSERT INTO inventory (item_name, quantity, category, added_date) VALUES (?, ?, ?, ?)`,
        [itemName, quantity, category, addedDate], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, itemName, quantity, category, addedDate });
        });
});

app.get("/api/inventory", (req, res) => {
    db.all("SELECT * FROM inventory ORDER BY category, item_name", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Inventory Manager: http://localhost:${PORT}`));
