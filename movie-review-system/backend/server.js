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
  user_name TEXT, movie_name TEXT, rating INTEGER, review TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/reviews", (req, res) => {
    const { userName, movieName, rating, review } = req.body;
    db.run(`INSERT INTO reviews (user_name, movie_name, rating, review) VALUES (?, ?, ?, ?)`,
        [userName, movieName, rating, review], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, userName, movieName, rating, review });
        });
});

app.get("/api/reviews", (req, res) => {
    db.all("SELECT * FROM reviews ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Movie Review Server: http://localhost:${PORT}`));
