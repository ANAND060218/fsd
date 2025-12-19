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

db.run(`CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guest_name TEXT, room_type TEXT, check_in TEXT, check_out TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/bookings", (req, res) => {
    const { guestName, roomType, checkIn, checkOut } = req.body;
    db.run(`INSERT INTO bookings (guest_name, room_type, check_in, check_out) VALUES (?, ?, ?, ?)`,
        [guestName, roomType, checkIn, checkOut], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, guestName, roomType, checkIn, checkOut });
        });
});

app.get("/api/bookings", (req, res) => {
    db.all("SELECT * FROM bookings ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Hotel Booking Server: http://localhost:${PORT}`));
