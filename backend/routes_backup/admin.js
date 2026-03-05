const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// ADMIN STATS
router.get('/stats', auth, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

    try {
        const [totalOrders] = await db.query('SELECT COUNT(*) as count FROM orders');
        const [revenueToday] = await db.query('SELECT SUM(total_amount) as total FROM orders WHERE DATE(created_at) = CURDATE()');
        const [activeUsers] = await db.query('SELECT COUNT(*) as count FROM users');
        const [pendingOrders] = await db.query('SELECT COUNT(*) as count FROM orders WHERE status = "pending"');
        const [recentOrders] = await db.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 10');

        res.json({
            totalOrders: totalOrders[0].count,
            revenue: revenueToday[0].total || 0,
            activeUsers: activeUsers[0].count,
            pendingOrders: pendingOrders[0].count,
            recentOrders
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
