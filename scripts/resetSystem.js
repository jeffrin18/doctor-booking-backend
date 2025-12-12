const db = require('../src/config/db');

const nuclearReset = async () => {
    try {
        console.log('☢️  STARTING NUCLEAR RESET...');

        // 1. Force Delete All Data
        await db.query('TRUNCATE TABLE bookings CASCADE');
        await db.query('TRUNCATE TABLE slots CASCADE');
        await db.query('TRUNCATE TABLE doctors CASCADE');
        await db.query('TRUNCATE TABLE users CASCADE');

        // 2. Insert ONE Test User (CRITICAL FIX)
        const userRes = await db.query(`
            INSERT INTO users (id, name, email) 
            VALUES (1, 'Test User', 'test@example.com')
            RETURNING id;
        `);
        console.log('👤 Added Test User (ID: 1)');

        // 3. Insert Doctors
        const docRes = await db.query(`
            INSERT INTO doctors (name, specialization) 
            VALUES 
                ('Dr. Smith', 'Concurrency Test (1 Seat)'),
                ('Dr. Ayesha', 'Happy Path (10 Seats)'),
                ('Dr. John', 'Sold Out Logic (3 Seats)')
            RETURNING id, name;
        `);
        const docs = docRes.rows;

        // 4. Insert FRESH Slots
        console.log('📅 Creating fresh slots...');

        // Dr. Smith (1 Seat)
        await db.query(`
            INSERT INTO slots (doctor_id, start_time, end_time, total_seats, booked_seats) VALUES 
            ($1, NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 1 hour', 1, 0)
        `, [docs[0].id]);

        // Dr. Ayesha (10 Seats)
        await db.query(`
            INSERT INTO slots (doctor_id, start_time, end_time, total_seats, booked_seats) VALUES 
            ($1, NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 1 hour', 10, 0)
        `, [docs[1].id]);

        // Dr. John (3 Seats)
        await db.query(`
            INSERT INTO slots (doctor_id, start_time, end_time, total_seats, booked_seats) VALUES 
            ($1, NOW() + INTERVAL '3 days', NOW() + INTERVAL '3 days 1 hour', 3, 0)
        `, [docs[2].id]);

        console.log('✨ SYSTEM RESET COMPLETE! User 1 created.');
        process.exit();

    } catch (err) {
        console.error('❌ Error during reset:', err);
        process.exit(1);
    }
};

nuclearReset();