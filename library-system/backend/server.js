const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3016;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("library.db");

db.run(`CREATE TABLE IF NOT EXISTS issued_books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_name TEXT, book_name TEXT, issue_date TEXT, return_date TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/books", (req, res) => {
    const { studentName, bookName, issueDate, returnDate } = req.body;
    db.run(`INSERT INTO issued_books (student_name, book_name, issue_date, return_date) VALUES (?, ?, ?, ?)`,
        [studentName, bookName, issueDate, returnDate], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, studentName, bookName, issueDate, returnDate });
        });
});

app.get("/api/books", (req, res) => {
    db.all("SELECT * FROM issued_books ORDER BY issue_date DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Library System: http://localhost:${PORT}`));
