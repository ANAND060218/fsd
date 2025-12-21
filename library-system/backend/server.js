const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3016;
const FINE_PER_DAY = 1.00;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("library.db");

db.run(`CREATE TABLE IF NOT EXISTS issued_books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_name TEXT, book_name TEXT, issue_date TEXT, return_date TEXT,
  returned INTEGER DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/books", (req, res) => {
    const { studentName, bookName, issueDate, returnDate } = req.body;
    db.run(`INSERT INTO issued_books (student_name, book_name, issue_date, return_date) VALUES (?, ?, ?, ?)`,
        [studentName, bookName, issueDate, returnDate], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, studentName, bookName, issueDate, returnDate, returned: 0 });
        });
});

// READ with filters
app.get("/api/books", (req, res) => {
    const { search, overdue, returned } = req.query;
    let sql = "SELECT * FROM issued_books WHERE 1=1";
    const params = [];
    if (search) { sql += " AND (student_name LIKE ? OR book_name LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    if (returned !== undefined) { sql += " AND returned = ?"; params.push(returned === 'true' ? 1 : 0); }
    sql += " ORDER BY issue_date DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else {
            const today = new Date().toISOString().split('T')[0];
            const processed = rows.map(row => {
                const isOverdue = !row.returned && row.return_date < today;
                const overdueDays = isOverdue ? Math.ceil((new Date(today) - new Date(row.return_date)) / (1000 * 60 * 60 * 24)) : 0;
                return { ...row, isOverdue, overdueDays, fine: overdueDays * FINE_PER_DAY };
            });
            if (overdue === 'true') res.json(processed.filter(r => r.isOverdue));
            else res.json(processed);
        }
    });
});

// UPDATE
app.put("/api/books/:id", (req, res) => {
    const { studentName, bookName, issueDate, returnDate, returned } = req.body;
    db.run(`UPDATE issued_books SET student_name = ?, book_name = ?, issue_date = ?, return_date = ?, returned = ? WHERE id = ?`,
        [studentName, bookName, issueDate, returnDate, returned ? 1 : 0, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else if (this.changes === 0) res.status(404).json({ error: "Book not found" });
            else res.json({ id: parseInt(req.params.id), studentName, bookName, issueDate, returnDate, returned });
        });
});

// MARK AS RETURNED
app.patch("/api/books/:id/return", (req, res) => {
    db.run("UPDATE issued_books SET returned = 1 WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), returned: true });
    });
});

// DELETE
app.delete("/api/books/:id", (req, res) => {
    db.run("DELETE FROM issued_books WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else if (this.changes === 0) res.status(404).json({ error: "Book not found" });
        else res.json({ message: "Book deleted" });
    });
});

app.listen(PORT, () => console.log(`Library System: http://localhost:${PORT}`));
