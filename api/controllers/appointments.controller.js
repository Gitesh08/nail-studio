const db = require('../config/db');

/**
 * @route   POST /api/appointments
 * @desc    Public route to submit a new salon appointment from the Angular frontend.
 * @access  Public
 */
const createAppointment = async (req, res) => {
    try {
        const { clientName, contact, requestedService, appointmentDateTime, additionalNotes } = req.body;

        // 1. Basic Validation (Mirroring Angular ReactiveFormsModule required states)
        if (!clientName || !contact || !requestedService || !appointmentDateTime) {
            return res.status(400).json({
                error: 'Bad Request',
                message: 'clientName, contact, requestedService, and appointmentDateTime are required fields.'
            });
        }

        // 2. Parse the Angular payload "YYYY-MM-DD at HH:MM" into distinct variables for Postgres
        // Expecting "2026-10-31 at 14:00" mapping
        const [datePart, timePart] = appointmentDateTime.split(' at ');

        if (!datePart || !timePart) {
            return res.status(400).json({
                error: 'Bad Request',
                message: 'appointmentDateTime must be formatted as "YYYY-MM-DD at HH:MM"'
            });
        }

        // 3. Execute PostgreSQL Insert
        const queryText = `
            INSERT INTO appointments 
            (client_name, client_phone, service_name, appointment_date, appointment_time, additional_notes) 
            VALUES ($1, $2, $3, $4, $5, $6) 
            RETURNING *;
        `;
        const queryParams = [clientName, contact, requestedService, datePart, timePart, additionalNotes || null];

        const result = await db.query(queryText, queryParams);

        // 4. Return the successfully generated UUID row
        return res.status(201).json({
            message: 'Appointment successfully created.',
            appointment: result.rows[0]
        });

    } catch (error) {
        console.error('❌ Error creating appointment:', error);
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'An error occurred while attempting to save the appointment.'
        });
    }
};

/**
 * @route   GET /api/appointments
 * @desc    Fetch all bookings ordered chronologically. Requires Firebase Bearer Token.
 * @access  Private (Admin)
 */
const getAppointments = async (req, res) => {
    try {
        const queryText = `
            SELECT * FROM appointments 
            ORDER BY appointment_date DESC, appointment_time DESC;
        `;
        const result = await db.query(queryText);

        return res.status(200).json({
            count: result.rowCount,
            appointments: result.rows
        });
    } catch (error) {
        console.error('❌ Error fetching appointments:', error);
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to retrieve appointments.'
        });
    }
};

/**
 * @route   PUT /api/appointments/:id/status
 * @desc    Update the processing status of a specific booking.
 * @access  Private (Admin)
 */
const updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];

        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({
                error: 'Bad Request',
                message: `Status must be one of: ${validStatuses.join(', ')}`
            });
        }

        const queryText = `
            UPDATE appointments 
            SET status = $1 
            WHERE id = $2 
            RETURNING *;
        `;
        const result = await db.query(queryText, [status, id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Not Found',
                message: `No appointment found matching id: ${id}`
            });
        }

        return res.status(200).json({
            message: 'Appointment status updated successfully.',
            appointment: result.rows[0]
        });

    } catch (error) {
        console.error('❌ Error updating appointment status:', error);
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to update the appointment status.'
        });
    }
};

module.exports = {
    createAppointment,
    getAppointments,
    updateAppointmentStatus
};
