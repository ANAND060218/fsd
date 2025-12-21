const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3015;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("donors.db");

db.run(`CREATE TABLE IF NOT EXISTS donors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  donor_name TEXT, blood_group TEXT, phone TEXT, email TEXT,
  city TEXT, age INTEGER, last_donation TEXT, available INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/donors", (req, res) => {
    const { donorName, bloodGroup, phone, email, city, age, lastDonation } = req.body;
    db.run(`INSERT INTO donors (donor_name, blood_group, phone, email, city, age, last_donation) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [donorName, bloodGroup, phone, email || '', city, age, lastDonation || ''], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, donorName, bloodGroup, phone, email, city, age, lastDonation, available: 1 });
        });
});

// READ with filters
app.get("/api/donors", (req, res) => {
    const { bloodGroup, city, search, available } = req.query;
    let sql = "SELECT * FROM donors WHERE 1=1";
    const params = [];
    if (bloodGroup) { sql += " AND blood_group = ?"; params.push(bloodGroup); }
    if (city) { sql += " AND city = ?"; params.push(city); }
    if (search) { sql += " AND (donor_name LIKE ? OR phone LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
    if (available === 'true') { sql += " AND available = 1"; }
    sql += " ORDER BY blood_group, donor_name";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Stats
app.get("/api/donors/stats", (req, res) => {
    db.all("SELECT blood_group, COUNT(*) as count FROM donors WHERE available = 1 GROUP BY blood_group", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// UPDATE
app.put("/api/donors/:id", (req, res) => {
    const { donorName, bloodGroup, phone, email, city, age, lastDonation } = req.body;
    db.run(`UPDATE donors SET donor_name = ?, blood_group = ?, phone = ?, email = ?, city = ?, age = ?, last_donation = ? WHERE id = ?`,
        [donorName, bloodGroup, phone, email, city, age, lastDonation, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: parseInt(req.params.id), donorName, bloodGroup, phone, email, city, age, lastDonation });
        });
});

// Toggle availability
app.patch("/api/donors/:id/availability", (req, res) => {
    db.run("UPDATE donors SET available = CASE WHEN available = 1 THEN 0 ELSE 1 END WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id) });
    });
});

// DELETE
app.delete("/api/donors/:id", (req, res) => {
    db.run("DELETE FROM donors WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ message: "Donor deleted" });
    });
});

app.listen(PORT, () => console.log(`Blood Donor Registry: http://localhost:${PORT}`));
