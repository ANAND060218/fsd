const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3010;
const SEAT_PRICE = 150;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("reservations.db");

db.run(`CREATE TABLE IF NOT EXISTS reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  passenger_name TEXT, email TEXT, phone TEXT,
  source TEXT, destination TEXT, travel_date TEXT,
  seats INTEGER, total_amount REAL,
  status TEXT DEFAULT 'Confirmed',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/reservations", (req, res) => {
    const { passengerName, email, phone, source, destination, travelDate, seats } = req.body;
    const totalAmount = seats * SEAT_PRICE;
    db.run(`INSERT INTO reservations (passenger_name, email, phone, source, destination, travel_date, seats, total_amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [passengerName, email, phone, source, destination, travelDate, seats, totalAmount], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, passengerName, email, phone, source, destination, travelDate, seats, totalAmount, status: 'Confirmed' });
        });
});

// READ with filters
app.get("/api/reservations", (req, res) => {
    const { date, source, destination, status, search } = req.query;
    let sql = "SELECT * FROM reservations WHERE 1=1";
    const params = [];
    if (date) { sql += " AND travel_date = ?"; params.push(date); }
    if (source) { sql += " AND source = ?"; params.push(source); }
    if (destination) { sql += " AND destination = ?"; params.push(destination); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    if (search) { sql += " AND (passenger_name LIKE ? OR email LIKE ? OR phone LIKE ?)"; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    sql += " ORDER BY travel_date, created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Stats
app.get("/api/reservations/stats", (req, res) => {
    db.get("SELECT COUNT(*) as total, SUM(seats) as totalSeats, SUM(total_amount) as revenue FROM reservations WHERE status = 'Confirmed'", [], (err, row) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(row);
    });
});

// UPDATE
app.put("/api/reservations/:id", (req, res) => {
    const { passengerName, email, phone, source, destination, travelDate, seats } = req.body;
    const totalAmount = seats * SEAT_PRICE;
    db.run(`UPDATE reservations SET passenger_name = ?, email = ?, phone = ?, source = ?, destination = ?, travel_date = ?, seats = ?, total_amount = ? WHERE id = ?`,
        [passengerName, email, phone, source, destination, travelDate, seats, totalAmount, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: parseInt(req.params.id), passengerName, email, phone, source, destination, travelDate, seats, totalAmount });
        });
});

// Update status
app.patch("/api/reservations/:id/status", (req, res) => {
    const { status } = req.body;
    db.run("UPDATE reservations SET status = ? WHERE id = ?", [status, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), status });
    });
});

// DELETE
app.delete("/api/reservations/:id", (req, res) => {
    db.run("DELETE FROM reservations WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Reservation deleted" });
    });
});

app.listen(PORT, () => console.log(`Bus Reservation: http://localhost:${PORT}`));
