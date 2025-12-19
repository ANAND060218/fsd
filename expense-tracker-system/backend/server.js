const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3021;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("expenses.db");

db.run(`CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  expense_name TEXT, amount REAL, expense_type TEXT, date TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/expenses", (req, res) => {
    const { expenseName, amount, expenseType, date } = req.body;
    db.run(`INSERT INTO expenses (expense_name, amount, expense_type, date) VALUES (?, ?, ?, ?)`,
        [expenseName, amount, expenseType, date], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, expenseName, amount, expenseType, date });
        });
});

app.get("/api/expenses", (req, res) => {
    db.all("SELECT * FROM expenses ORDER BY date DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Expense Tracker: http://localhost:${PORT}`));
