const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET_KEY = "MY_SECRET_KEY";

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'repair_db'
});

// --- API Auth & Repairs (โค้ดส่วนเดิม) ---
app.post('/register', async (req, res) => {
    const { username, password, role } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    try {
        await db.query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hashed, role]);
        res.send({ status: "ok" });
    } catch (e) { res.status(500).send("User exists"); }
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0 || !(await bcrypt.compare(password, rows[0].password))) {
        return res.status(401).send("Error");
    }
    const token = jwt.sign({ id: rows[0].id, role: rows[0].role }, SECRET_KEY);
    res.json({ token, role: rows[0].role });
});

app.post('/api/report', async (req, res) => {
    const { title, description, token } = req.body;
    const decoded = jwt.verify(token, SECRET_KEY);
    await db.query('INSERT INTO repairs (user_id, title, description) VALUES (?, ?, ?)', [decoded.id, title, description]);
    res.send("Success");
});

app.get('/api/my-repairs', async (req, res) => {
    const token = req.headers.authorization;
    const decoded = jwt.verify(token, SECRET_KEY);
    const [rows] = await db.query('SELECT * FROM repairs WHERE user_id = ? ORDER BY created_at DESC', [decoded.id]);
    res.json(rows);
});

app.get('/api/admin/repairs', async (req, res) => {
    const [rows] = await db.query('SELECT r.*, u.username FROM repairs r JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC');
    res.json(rows);
});

app.put('/api/admin/update', async (req, res) => {
    const { id, status, finish_date } = req.body;
    await db.query('UPDATE repairs SET status = ?, finish_date = ? WHERE id = ?', [status, finish_date, id]);
    res.send("Updated");
});

// --- API สำหรับ Admin ลบรายการ (แก้ไขใหม่ให้ส่ง status 200) ---
app.delete('/api/admin/delete/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('DELETE FROM repairs WHERE id = ?', [id]);
        if (result.affectedRows > 0) {
            res.status(200).send("Deleted");
        } else {
            res.status(404).send("Not Found");
        }
    } catch (e) { 
        console.error(e);
        res.status(500).send("Error"); 
    }
});

app.listen(5000, () => console.log("Backend running on port 5000"));