const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET ALL MENU ITEMS (Public)
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM menu_items WHERE is_available = TRUE');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ADD NEW MENU ITEM (Admin Only)
router.post('/', auth, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

    try {
        const { name, category, price, image_url, description, rating } = req.body;
        await db.query(
            'INSERT INTO menu_items (name, category, price, image_url, description, rating) VALUES (?, ?, ?, ?, ?, ?)',
            [name, category, price, image_url || 'https://via.placeholder.com/150', description || '', rating || 4.5]
        );
        res.status(201).json({ message: 'Item added successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// TOGGLE AVAILABILITY (Admin Only)
router.patch('/:id/toggle', auth, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    try {
        await db.query('UPDATE menu_items SET is_available = NOT is_available WHERE id = ?', [req.params.id]);
        res.json({ message: 'Availability toggled' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
