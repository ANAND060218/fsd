const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3024;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("bank.db");

db.run(`CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_holder TEXT, account_number TEXT, transaction_type TEXT, amount REAL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/transactions", (req, res) => {
    const { accountHolder, accountNumber, transactionType, amount } = req.body;

    // Validate withdrawal doesn't exceed balance
    if (transactionType === 'Withdraw') {
        db.all("SELECT * FROM transactions WHERE account_number = ?", [accountNumber], (err, rows) => {
            let balance = rows.reduce((bal, t) => t.transaction_type === 'Deposit' ? bal + t.amount : bal - t.amount, 0);
            if (amount > balance) return res.status(400).json({ error: "Insufficient balance" });

            db.run(`INSERT INTO transactions (account_holder, account_number, transaction_type, amount) VALUES (?, ?, ?, ?)`,
                [accountHolder, accountNumber, transactionType, amount], function (err) {
                    if (err) res.status(500).json({ error: err.message });
                    else res.json({ id: this.lastID, accountHolder, accountNumber, transactionType, amount });
                });
        });
    } else {
        db.run(`INSERT INTO transactions (account_holder, account_number, transaction_type, amount) VALUES (?, ?, ?, ?)`,
            [accountHolder, accountNumber, transactionType, amount], function (err) {
                if (err) res.status(500).json({ error: err.message });
                else res.json({ id: this.lastID, accountHolder, accountNumber, transactionType, amount });
            });
    }
});

// READ with filters
app.get("/api/transactions", (req, res) => {
    const { accountNumber, type, search } = req.query;
    let sql = "SELECT * FROM transactions WHERE 1=1";
    const params = [];
    if (accountNumber) { sql += " AND account_number = ?"; params.push(accountNumber); }
    if (type) { sql += " AND transaction_type = ?"; params.push(type); }
    if (search) { sql += " AND (account_holder LIKE ? OR account_number LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    sql += " ORDER BY created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// GET balance for account
app.get("/api/balance/:accountNumber", (req, res) => {
    db.all("SELECT * FROM transactions WHERE account_number = ?", [req.params.accountNumber], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const balance = rows.reduce((bal, t) => t.transaction_type === 'Deposit' ? bal + t.amount : bal - t.amount, 0);
        const holder = rows.length > 0 ? rows[0].account_holder : 'Unknown';
        res.json({ accountNumber: req.params.accountNumber, accountHolder: holder, balance, transactionCount: rows.length });
    });
});

// DELETE transaction
app.delete("/api/transactions/:id", (req, res) => {
    db.run("DELETE FROM transactions WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else if (this.changes === 0) res.status(404).json({ error: "Transaction not found" });
        else res.json({ message: "Transaction deleted" });
    });
});

app.listen(PORT, () => console.log(`Bank Portal: http://localhost:${PORT}`));
