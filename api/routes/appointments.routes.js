const express = require('express');
const router = express.Router();

const { verifyToken } = require('../middleware/auth.middleware');
const {
    createAppointment,
    getAppointments,
    updateAppointmentStatus
} = require('../controllers/appointments.controller');

// --- PUBLIC ROUTES ---

// POST /api/appointments
// Accepts payloads directly from the Angular Frontend Booking Modal.
router.post('/', createAppointment);

// --- PROTECTED ADMIN ROUTES ---
// The verifyToken middleware sits explicitly on these routes to block unauthorized reads/writes.

// GET /api/appointments
router.get('/', verifyToken, getAppointments);

// PUT /api/appointments/:id/status
router.put('/:id/status', verifyToken, updateAppointmentStatus);

module.exports = router;
