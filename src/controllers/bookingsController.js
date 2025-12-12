const db = require('../config/db');

exports.bookSeat = async (req, res) => {
    // We expect the frontend to send the user_id and slot_id
    const { userId, slotId } = req.body;

    if (!userId || !slotId) {
        return res.status(400).json({ error: 'Missing userId or slotId' });
    }

    try {
        // --- THE CONCURRENCY MAGIC ---
        // We try to increment 'booked_seats' ONLY IF it is less than 'total_seats'.
        // This is an "Atomic Operation" - Postgres locks the row automatically during this update.
        const updateResult = await db.query(`
            UPDATE slots 
            SET booked_seats = booked_seats + 1 
            WHERE id = $1 AND booked_seats < total_seats 
            RETURNING id, doctor_id, start_time;
        `, [slotId]);

        // If no rows were returned, it means the condition (booked < total) failed.
        // The slot is full!
        if (updateResult.rows.length === 0) {
            return res.status(409).json({ 
                status: 'FAILED',
                message: 'Slot is fully booked (Race Condition Handled!)' 
            });
        }

        // If we got here, we successfully reserved a spot.
        // Now record the booking in the bookings table.
        const bookingResult = await db.query(`
            INSERT INTO bookings (user_id, slot_id, status)
            VALUES ($1, $2, 'CONFIRMED')
            RETURNING id, booking_time;
        `, [userId, slotId]);

        res.status(201).json({
            status: 'SUCCESS',
            message: 'Booking confirmed!',
            bookingId: bookingResult.rows[0].id,
            slotDetails: updateResult.rows[0]
        });

    } catch (err) {
        console.error('Booking Error:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};