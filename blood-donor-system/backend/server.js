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
  donor_name TEXT, blood_group TEXT, phone TEXT, city TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.post("/api/donors", (req, res) => {
    const { donorName, bloodGroup, phone, city } = req.body;
    db.run(`INSERT INTO donors (donor_name, blood_group, phone, city) VALUES (?, ?, ?, ?)`,
        [donorName, bloodGroup, phone, city], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, donorName, bloodGroup, phone, city });
        });
});

app.get("/api/donors", (req, res) => {
    db.all("SELECT * FROM donors ORDER BY blood_group, donor_name", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Blood Donor Registry: http://localhost:${PORT}`));
