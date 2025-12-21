const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3011;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("bookings.db");

const ROOM_PRICES = { Standard: 100, Deluxe: 150, Suite: 250, Presidential: 500 };

db.run(`CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guest_name TEXT, email TEXT, phone TEXT,
  room_type TEXT, check_in TEXT, check_out TEXT,
  guests INTEGER, nights INTEGER, total_amount REAL,
  status TEXT DEFAULT 'Confirmed', special_requests TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/bookings", (req, res) => {
    const { guestName, email, phone, roomType, checkIn, checkOut, guests, specialRequests } = req.body;
    const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
    if (nights <= 0) return res.status(400).json({ error: "Check-out must be after check-in" });
    const totalAmount = ROOM_PRICES[roomType] * nights;
    db.run(`INSERT INTO bookings (guest_name, email, phone, room_type, check_in, check_out, guests, nights, total_amount, special_requests) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [guestName, email, phone, roomType, checkIn, checkOut, guests, nights, totalAmount, specialRequests || ''], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, guestName, email, phone, roomType, checkIn, checkOut, guests, nights, totalAmount, status: 'Confirmed' });
        });
});

// READ with filters
app.get("/api/bookings", (req, res) => {
    const { roomType, status, search, checkIn } = req.query;
    let sql = "SELECT * FROM bookings WHERE 1=1";
    const params = [];
    if (roomType) { sql += " AND room_type = ?"; params.push(roomType); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    if (search) { sql += " AND (guest_name LIKE ? OR phone LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    if (checkIn) { sql += " AND check_in = ?"; params.push(checkIn); }
    sql += " ORDER BY check_in DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Stats
app.get("/api/bookings/stats", (req, res) => {
    db.get("SELECT COUNT(*) as total, SUM(total_amount) as revenue, SUM(nights) as totalNights FROM bookings WHERE status = 'Confirmed' OR status = 'Checked In'", [], (err, row) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(row);
    });
});

// Room prices
app.get("/api/rooms/prices", (req, res) => res.json(ROOM_PRICES));

// UPDATE
app.put("/api/bookings/:id", (req, res) => {
    const { guestName, email, phone, roomType, checkIn, checkOut, guests, specialRequests } = req.body;
    const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
    const totalAmount = ROOM_PRICES[roomType] * nights;
    db.run(`UPDATE bookings SET guest_name = ?, email = ?, phone = ?, room_type = ?, check_in = ?, check_out = ?, guests = ?, nights = ?, total_amount = ?, special_requests = ? WHERE id = ?`,
        [guestName, email, phone, roomType, checkIn, checkOut, guests, nights, totalAmount, specialRequests, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: parseInt(req.params.id), guestName, email, phone, roomType, checkIn, checkOut, guests, nights, totalAmount, specialRequests });
        });
});

// Update status
app.patch("/api/bookings/:id/status", (req, res) => {
    const { status } = req.body;
    db.run("UPDATE bookings SET status = ? WHERE id = ?", [status, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), status });
    });
});

// DELETE
app.delete("/api/bookings/:id", (req, res) => {
    db.run("DELETE FROM bookings WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Booking deleted" });
    });
});

app.listen(PORT, () => console.log(`Hotel Booking: http://localhost:${PORT}`));
