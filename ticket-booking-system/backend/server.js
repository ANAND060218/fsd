const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("bookings.db");

db.run(`
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_name TEXT,
    movie_name TEXT,
    seat_type TEXT,
    show_date TEXT,
    num_tickets INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

app.post("/api/bookings", (req, res) => {
    const { userName, movieName, seatType, showDate, numTickets } = req.body;

    db.run(
        `INSERT INTO bookings (user_name, movie_name, seat_type, show_date, num_tickets) VALUES (?, ?, ?, ?, ?)`,
        [userName, movieName, seatType, showDate, numTickets],
        function (err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json({ id: this.lastID, userName, movieName, seatType, showDate, numTickets });
            }
        }
    );
});

app.get("/api/bookings", (req, res) => {
    db.all("SELECT * FROM bookings ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Ticket Booking Server running at http://localhost:${PORT}`);
});
