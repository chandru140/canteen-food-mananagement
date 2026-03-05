const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

// PLACE ORDER
router.post('/', auth, validate(schemas.order), async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { cart, order_mode, table_no, pickup_token, total } = req.body;
        const user_id = req.user.id || null;

        const [orderResult] = await connection.query(
            'INSERT INTO orders (user_id, order_mode, table_no, pickup_token, total_amount) VALUES (?, ?, ?, ?, ?)',
            [user_id, order_mode, table_no, pickup_token, total]
        );

        const orderId = orderResult.insertId;

        for (const item of cart) {
            await connection.query(
                'INSERT INTO order_items (order_id, menu_item_id, name, price, quantity) VALUES (?, ?, ?, ?, ?)',
                [orderId, item.id || 0, item.name, item.price, item.quantity || 1]
            );
        }

        await connection.commit();
        res.status(201).json({ message: 'Order placed successfully', order_id: orderId });
    } catch (err) {
        await connection.rollback();
        res.status(500).json({ message: err.message });
    } finally {
        connection.release();
    }
});

// GET MY ORDERS
router.get('/my', auth, async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// UPDATE ORDER STATUS (Admin Only)
router.patch('/:id/status', auth, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Only admin can update status' });
        }

        const { status } = req.body;
        const { id } = req.params;

        const validStatuses = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
        res.json({ message: `Order status updated to ${status}` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
