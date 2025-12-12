const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./src/config/db');

const bookingRoutes = require('./src/routes/bookingRoutes');
const doctorRoutes = require('./src/routes/doctorRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/bookings', bookingRoutes); 
app.use('/api/doctors', doctorRoutes);

app.get('/', (req, res) => {
    res.send('API is running...');
});

// Test Route
app.get('/', (req, res) => {
    res.send('API is running...');
});

// Database Connection Test
app.get('/test-db', async (req, res) => {
    try {
        const result = await db.query('SELECT NOW()');
        res.json({ message: 'Database Connected!', time: result.rows[0].now });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database Connection Failed' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});