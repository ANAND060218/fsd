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

app.post("/api/transactions", (req, res) => {
    const { accountHolder, accountNumber, transactionType, amount } = req.body;
    db.run(`INSERT INTO transactions (account_holder, account_number, transaction_type, amount) VALUES (?, ?, ?, ?)`,
        [accountHolder, accountNumber, transactionType, amount], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, accountHolder, accountNumber, transactionType, amount });
        });
});

app.get("/api/transactions", (req, res) => {
    db.all("SELECT * FROM transactions ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.get("/api/balance/:accountNumber", (req, res) => {
    const { accountNumber } = req.params;
    db.all("SELECT * FROM transactions WHERE account_number = ?", [accountNumber], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        let balance = 0;
        rows.forEach(t => {
            if (t.transaction_type === 'Deposit') balance += t.amount;
            else if (t.transaction_type === 'Withdraw') balance -= t.amount;
        });
        res.json({ accountNumber, balance });
    });
});

app.listen(PORT, () => console.log(`Bank Portal: http://localhost:${PORT}`));
