const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3006;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("events.db");

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT, description TEXT, date TEXT, venue TEXT, capacity INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS participants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT, email TEXT, phone TEXT, event_id INTEGER,
      status TEXT DEFAULT 'Registered',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (event_id) REFERENCES events(id)
    )`);
});

// Events CRUD
app.post("/api/events", (req, res) => {
    const { name, description, date, venue, capacity } = req.body;
    db.run("INSERT INTO events (name, description, date, venue, capacity) VALUES (?, ?, ?, ?, ?)",
        [name, description, date, venue, capacity], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, name, description, date, venue, capacity });
        });
});

app.get("/api/events", (req, res) => {
    const { search, upcoming } = req.query;
    let sql = "SELECT e.*, (SELECT COUNT(*) FROM participants WHERE event_id = e.id) as registered FROM events e WHERE 1=1";
    const params = [];
    if (search) { sql += " AND (name LIKE ? OR venue LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    if (upcoming === 'true') { sql += " AND date >= date('now')"; }
    sql += " ORDER BY date";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.put("/api/events/:id", (req, res) => {
    const { name, description, date, venue, capacity } = req.body;
    db.run("UPDATE events SET name = ?, description = ?, date = ?, venue = ?, capacity = ? WHERE id = ?",
        [name, description, date, venue, capacity, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: parseInt(req.params.id), name, description, date, venue, capacity });
        });
});

app.delete("/api/events/:id", (req, res) => {
    db.run("DELETE FROM participants WHERE event_id = ?", [req.params.id]);
    db.run("DELETE FROM events WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Event deleted" });
    });
});

// Participants CRUD
app.post("/api/participants", (req, res) => {
    const { name, email, phone, eventId } = req.body;
    // Check capacity
    db.get("SELECT capacity, (SELECT COUNT(*) FROM participants WHERE event_id = ?) as registered FROM events WHERE id = ?", [eventId, eventId], (err, event) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!event) return res.status(404).json({ error: "Event not found" });
        if (event.registered >= event.capacity) return res.status(400).json({ error: "Event is full" });
        db.run("INSERT INTO participants (name, email, phone, event_id) VALUES (?, ?, ?, ?)",
            [name, email, phone, eventId], function (err) {
                if (err) res.status(500).json({ error: err.message });
                else res.json({ id: this.lastID, name, email, phone, eventId, status: 'Registered' });
            });
    });
});

app.get("/api/participants", (req, res) => {
    const { eventId, search, status } = req.query;
    let sql = "SELECT p.*, e.name as event_name FROM participants p JOIN events e ON p.event_id = e.id WHERE 1=1";
    const params = [];
    if (eventId) { sql += " AND event_id = ?"; params.push(eventId); }
    if (search) { sql += " AND (p.name LIKE ? OR p.email LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    if (status) { sql += " AND p.status = ?"; params.push(status); }
    sql += " ORDER BY p.created_at DESC";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.patch("/api/participants/:id/status", (req, res) => {
    const { status } = req.body;
    db.run("UPDATE participants SET status = ? WHERE id = ?", [status, req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id), status });
    });
});

app.delete("/api/participants/:id", (req, res) => {
    db.run("DELETE FROM participants WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Participant removed" });
    });
});

app.listen(PORT, () => console.log(`Event Registration: http://localhost:${PORT}`));
