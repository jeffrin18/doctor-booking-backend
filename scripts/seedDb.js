const db = require('../src/config/db');

const seedData = async () => {
    try {
        console.log('🌱 Seeding Data...');

        // 1. Insert Doctors
        // RETURNING id allows us to use the specific IDs for the slots below
        const docRes = await db.query(`
            INSERT INTO doctors (name, specialization) 
            VALUES 
                ('Dr. Smith', 'General Physician'),
                ('Dr. Ayesha', 'Dermatologist'),
                ('Dr. John', 'Dentist')
            RETURNING id, name;
        `);
        
        const doctors = docRes.rows;
        console.log('✅ Doctors Inserted:', doctors.length);

        // 2. Insert Slots (Times are just examples)
        // We use NOW() + interval to make sure slots are always in the future when you run this
        
        // Doctor 1: Strict Appointment (1 seat per slot)
        await db.query(`
            INSERT INTO slots (doctor_id, start_time, end_time, total_seats, booked_seats)
            VALUES 
                ($1, NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 1 hour', 1, 0),
                ($1, NOW() + INTERVAL '1 day 2 hours', NOW() + INTERVAL '1 day 3 hours', 1, 0)
        `, [doctors[0].id]);

        // Doctor 2: Vaccination Drive (50 seats - High Concurrency Test!)
        await db.query(`
            INSERT INTO slots (doctor_id, start_time, end_time, total_seats, booked_seats)
            VALUES 
                ($1, NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 4 hours', 50, 0)
        `, [doctors[1].id]);

        console.log('✅ Slots Inserted!');
        process.exit();

    } catch (err) {
        console.error('❌ Error seeding data:', err);
        process.exit(1);
    }
};

seedData();