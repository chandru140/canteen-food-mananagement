const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { validate, schemas } = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');

// REGISTER
router.post('/register', authLimiter, validate(schemas.register), async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);
        
        await db.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword]
        );

        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Email already exists' });
        }
        res.status(500).json({ message: err.message });
    }
});

// LOGIN (Student & Admin)
router.post('/login', authLimiter, validate(schemas.login), async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (role === 'admin') {
            if (password === process.env.ADMIN_PASSWORD) {
                const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '24h' });
                return res.json({ token, role: 'admin', name: 'Admin' });
            } else {
                return res.status(401).json({ message: 'Invalid admin password' });
            }
        }

        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        const user = rows[0];

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user.id, name: user.name, role: 'student' }, process.env.JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, role: 'student', name: user.name });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
