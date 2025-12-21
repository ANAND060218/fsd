const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3022;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const db = new sqlite3.Database("contacts.db");

db.run(`CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT, email TEXT, phone TEXT, company TEXT, category TEXT DEFAULT 'Personal',
  notes TEXT, favorite INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// CREATE
app.post("/api/contacts", (req, res) => {
    const { name, email, phone, company, category, notes } = req.body;
    db.run(`INSERT INTO contacts (name, email, phone, company, category, notes) VALUES (?, ?, ?, ?, ?, ?)`,
        [name, email, phone, company || '', category || 'Personal', notes || ''], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else res.json({ id: this.lastID, name, email, phone, company, category, notes, favorite: 0 });
        });
});

// READ with filters
app.get("/api/contacts", (req, res) => {
    const { category, search, favorite } = req.query;
    let sql = "SELECT * FROM contacts WHERE 1=1";
    const params = [];
    if (category) { sql += " AND category = ?"; params.push(category); }
    if (search) { sql += " AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR company LIKE ?)"; params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`); }
    if (favorite === 'true') { sql += " AND favorite = 1"; }
    sql += " ORDER BY favorite DESC, name";
    db.all(sql, params, (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// UPDATE
app.put("/api/contacts/:id", (req, res) => {
    const { name, email, phone, company, category, notes } = req.body;
    db.run(`UPDATE contacts SET name = ?, email = ?, phone = ?, company = ?, category = ?, notes = ? WHERE id = ?`,
        [name, email, phone, company, category, notes, req.params.id], function (err) {
            if (err) res.status(500).json({ error: err.message });
            else if (this.changes === 0) res.status(404).json({ error: "Contact not found" });
            else res.json({ id: parseInt(req.params.id), name, email, phone, company, category, notes });
        });
});

// Toggle favorite
app.patch("/api/contacts/:id/favorite", (req, res) => {
    db.run("UPDATE contacts SET favorite = CASE WHEN favorite = 1 THEN 0 ELSE 1 END WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else res.json({ id: parseInt(req.params.id) });
    });
});

// DELETE
app.delete("/api/contacts/:id", (req, res) => {
    db.run("DELETE FROM contacts WHERE id = ?", [req.params.id], function (err) {
        if (err) res.status(500).json({ error: err.message });
        else if (this.changes === 0) res.status(404).json({ error: "Contact not found" });
        else res.json({ message: "Contact deleted" });
    });
});

app.listen(PORT, () => console.log(`Contact Manager: http://localhost:${PORT}`));
