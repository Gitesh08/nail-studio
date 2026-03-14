require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Import configuration and middleware
const db = require('./config/db');
const { verifyToken } = require('./middleware/auth.middleware');

// Import Routes
const appointmentsRouter = require('./routes/appointments.routes');
const contentRouter = require('./routes/content.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Basic Express Middleware
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Parse incoming JSON payloads

// Health Check Route
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'V Nailed API is running.' });
});

// Register Application Routes
app.use('/api/appointments', appointmentsRouter);
app.use('/api/content', contentRouter);

// Server Initialization
app.listen(PORT, () => {
    console.log(`🚀 V Nailed Server is actively listening on port ${PORT}`);
});
