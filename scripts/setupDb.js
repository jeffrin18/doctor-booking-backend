const db = require('../src/config/db');

const createTables = async () => {
    try {
        console.log('⏳ Creating Tables...');

        // 1. Users Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 2. Doctors Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS doctors (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                specialization VARCHAR(100) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 3. Slots Table (The core of concurrency)
        await db.query(`
            CREATE TABLE IF NOT EXISTS slots (
                id SERIAL PRIMARY KEY,
                doctor_id INTEGER REFERENCES doctors(id),
                start_time TIMESTAMP NOT NULL,
                end_time TIMESTAMP NOT NULL,
                total_seats INTEGER NOT NULL DEFAULT 1,
                booked_seats INTEGER NOT NULL DEFAULT 0,
                version INTEGER DEFAULT 0, 
                UNIQUE(doctor_id, start_time)
            );
        `);

        // 4. Bookings Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS bookings (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                slot_id INTEGER REFERENCES slots(id),
                status VARCHAR(20) CHECK (status IN ('PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED')),
                booking_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('✅ All Tables Created Successfully!');
        process.exit();

    } catch (err) {
        console.error('❌ Error creating tables:', err);
        process.exit(1);
    }
};

createTables();