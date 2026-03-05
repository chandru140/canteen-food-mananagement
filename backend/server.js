const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menu');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3001;

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// SERVE FRONTEND STATIC FILES
app.use(express.static(path.join(__dirname, '../')));

// API ROUTES
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// FALLBACK TO SERVE HTML FILES (Catch-all)
app.use((req, res) => {
    // If it's an API route that wasn't found, 404
    if (req.url.startsWith('/api')) {
        return res.status(404).json({ message: 'API endpoint not found' });
    }
    // Otherwise serve index.html (Simple multi-page fallback)
    res.sendFile(path.join(__dirname, '../index.html'));
});

app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});
