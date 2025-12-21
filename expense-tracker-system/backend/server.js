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

// CREATE
app.post("/api/expenses", (req, res) => {
    const { expenseName, amount, expenseType, date } = req.body;
    db.run(`INSERT INTO expenses (expense_name, amount, expense_type, date) VALUES (?, ?, ?, ?)`,
        [expenseName, amount, expenseType, date], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, expenseName, amount, expenseType, date });
        });
});

// READ with filters
app.get("/api/expenses", (req, res) => {
    const { type, startDate, endDate, search } = req.query;
    let sql = "SELECT * FROM expenses WHERE 1=1";
    const params = [];

    if (type) { sql += " AND expense_type = ?"; params.push(type); }
    if (startDate) { sql += " AND date >= ?"; params.push(startDate); }
    if (endDate) { sql += " AND date <= ?"; params.push(endDate); }
    if (search) { sql += " AND expense_name LIKE ?"; params.push(`%${search}%`); }

    sql += " ORDER BY date DESC";

    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// GET stats/summary
app.get("/api/expenses/stats", (req, res) => {
    db.all(`SELECT expense_type, SUM(amount) as total, COUNT(*) as count FROM expenses GROUP BY expense_type`, [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// UPDATE
app.put("/api/expenses/:id", (req, res) => {
    const { expenseName, amount, expenseType, date } = req.body;
    db.run(`UPDATE expenses SET expense_name = ?, amount = ?, expense_type = ?, date = ? WHERE id = ?`,
        [expenseName, amount, expenseType, date, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else if (this.changes === 0) res.status(404).json({ error: "Expense not found" });
            else res.json({ id: parseInt(req.params.id), expenseName, amount, expenseType, date });
        });
});

// DELETE
app.delete("/api/expenses/:id", (req, res) => {
    db.run("DELETE FROM expenses WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else if (this.changes === 0) res.status(404).json({ error: "Expense not found" });
        else res.json({ message: "Expense deleted" });
    });
});

app.listen(PORT, () => console.log(`Expense Tracker: http://localhost:${PORT}`));
