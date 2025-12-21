const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3012;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("reviews.db");

db.run(`CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_name TEXT, movie_name TEXT, genre TEXT, rating INTEGER, review TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/reviews", (req, res) => {
    const { userName, movieName, genre, rating, review } = req.body;
    db.run(`INSERT INTO reviews (user_name, movie_name, genre, rating, review) VALUES (?, ?, ?, ?, ?)`,
        [userName, movieName, genre || 'Other', rating, review], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, userName, movieName, genre, rating, review });
        });
});

// READ with filters
app.get("/api/reviews", (req, res) => {
    const { genre, minRating, search } = req.query;
    let sql = "SELECT * FROM reviews WHERE 1=1";
    const params = [];
    if (genre) { sql += " AND genre = ?"; params.push(genre); }
    if (minRating) { sql += " AND rating >= ?"; params.push(minRating); }
    if (search) { sql += " AND (movie_name LIKE ? OR user_name LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    sql += " ORDER BY created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Stats
app.get("/api/reviews/stats", (req, res) => {
    db.all("SELECT movie_name, AVG(rating) as avgRating, COUNT(*) as reviewCount FROM reviews GROUP BY movie_name ORDER BY avgRating DESC LIMIT 10", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// UPDATE
app.put("/api/reviews/:id", (req, res) => {
    const { userName, movieName, genre, rating, review } = req.body;
    db.run(`UPDATE reviews SET user_name = ?, movie_name = ?, genre = ?, rating = ?, review = ? WHERE id = ?`,
        [userName, movieName, genre, rating, review, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else if (this.changes === 0) res.status(404).json({ error: "Review not found" });
            else res.json({ id: parseInt(req.params.id), userName, movieName, genre, rating, review });
        });
});

// DELETE
app.delete("/api/reviews/:id", (req, res) => {
    db.run("DELETE FROM reviews WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else if (this.changes === 0) res.status(404).json({ error: "Review not found" });
        else res.json({ message: "Review deleted" });
    });
});

app.listen(PORT, () => console.log(`Movie Review Server: http://localhost:${PORT}`));
