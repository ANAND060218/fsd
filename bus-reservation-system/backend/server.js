const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3010;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("reservations.db");

db.run(`
  CREATE TABLE IF NOT EXISTS reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    passenger_name TEXT,
    source TEXT,
    destination TEXT,
    travel_date TEXT,
    seats INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

app.post("/api/reservations", (req, res) => {
    const { passengerName, source, destination, travelDate, seats } = req.body;

    db.run(
        `INSERT INTO reservations (passenger_name, source, destination, travel_date, seats) VALUES (?, ?, ?, ?, ?)`,
        [passengerName, source, destination, travelDate, seats],
        function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, passengerName, source, destination, travelDate, seats });
        }
    );
});

app.get("/api/reservations", (req, res) => {
    db.all("SELECT * FROM reservations ORDER BY created_at DESC", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Bus Reservation Server: http://localhost:${PORT}`));
