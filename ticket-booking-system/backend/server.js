const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3001;

const SEAT_PRICES = { Regular: 10, Premium: 15, VIP: 25 };

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("bookings.db");

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT, genre TEXT, duration INTEGER, rating TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS shows (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      movie_id INTEGER, show_date TEXT, show_time TEXT, available_seats INTEGER DEFAULT 100,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (movie_id) REFERENCES movies(id)
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_name TEXT, email TEXT, phone TEXT,
      show_id INTEGER, seat_type TEXT, num_tickets INTEGER, total_amount REAL,
      status TEXT DEFAULT 'Confirmed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (show_id) REFERENCES shows(id)
    )`);
    // Sample movies
    db.get("SELECT COUNT(*) as c FROM movies", (err, row) => {
        if (row?.c === 0) {
            const movies = [['Avengers', 'Action', 180, 'PG-13'], ['Inception', 'Sci-Fi', 150, 'PG-13'], ['The Lion King', 'Animation', 120, 'G']];
            movies.forEach(m => db.run("INSERT INTO movies (name, genre, duration, rating) VALUES (?, ?, ?, ?)", m, function (e) {
                const today = new Date().toISOString().split('T')[0];
                ['10:00', '14:00', '18:00'].forEach(t => db.run("INSERT INTO shows (movie_id, show_date, show_time) VALUES (?, ?, ?)", [this.lastID, today, t]));
            }));
        }
    });
});

// Movies
app.get("/api/movies", (req, res) => {
    db.all("SELECT * FROM movies ORDER BY name", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Shows
app.get("/api/shows", (req, res) => {
    const { movieId, date } = req.query;
    let sql = `SELECT s.*, m.name as movie_name, m.genre, m.duration FROM shows s JOIN movies m ON s.movie_id = m.id WHERE 1=1`;
    const params = [];
    if (movieId) { sql += " AND s.movie_id = ?"; params.push(movieId); }
    if (date) { sql += " AND s.show_date = ?"; params.push(date); }
    sql += " ORDER BY s.show_date, s.show_time";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Create booking
app.post("/api/bookings", (req, res) => {
    const { userName, email, phone, showId, seatType, numTickets } = req.body;
    db.get("SELECT available_seats FROM shows WHERE id = ?", [showId], (err, show) => {
        if (!show) return res.status(404).json({ error: "Show not found" });
        if (show.available_seats < numTickets) return res.status(400).json({ error: "Not enough seats" });
        const totalAmount = SEAT_PRICES[seatType] * numTickets;
        db.run("INSERT INTO bookings (user_name, email, phone, show_id, seat_type, num_tickets, total_amount) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [userName, email, phone, showId, seatType, numTickets, totalAmount], function (err) {
                if (err) return res.status(500).json({ error: err.message });
                db.run("UPDATE shows SET available_seats = available_seats - ? WHERE id = ?", [numTickets, showId]);
                res.json({ id: this.lastID, userName, email, phone, showId, seatType, numTickets, totalAmount, status: 'Confirmed' });
            });
    });
});

// Get bookings
app.get("/api/bookings", (req, res) => {
    const { status, search } = req.query;
    let sql = `SELECT b.*, s.show_date, s.show_time, m.name as movie_name FROM bookings b 
               JOIN shows s ON b.show_id = s.id JOIN movies m ON s.movie_id = m.id WHERE 1=1`;
    const params = [];
    if (status) { sql += " AND b.status = ?"; params.push(status); }
    if (search) { sql += " AND (b.user_name LIKE ? OR b.phone LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    sql += " ORDER BY b.created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Cancel booking
app.patch("/api/bookings/:id/cancel", (req, res) => {
    db.get("SELECT show_id, num_tickets FROM bookings WHERE id = ? AND status = 'Confirmed'", [req.params.id], (err, booking) => {
        if (!booking) return res.status(404).json({ error: "Booking not found or already cancelled" });
        db.run("UPDATE bookings SET status = 'Cancelled' WHERE id = ?", [req.params.id]);
        db.run("UPDATE shows SET available_seats = available_seats + ? WHERE id = ?", [booking.num_tickets, booking.show_id]);
        res.json({ id: parseInt(req.params.id), status: 'Cancelled' });
    });
});

// Prices
app.get("/api/prices", (req, res) => res.json(SEAT_PRICES));

app.listen(PORT, () => console.log(`Ticket Booking: http://localhost:${PORT}`));
