const db = require('../src/config/db');

const runConcurrencyTest = async () => {
    console.log('🔥 Starting Concurrency Test (Race Condition Check)...');

    try {
        // 1. Get a slot with only 1 seat available
        // We look for the "Strict Appointment" we created earlier
        const slotResult = await db.query(`
            SELECT id FROM slots WHERE total_seats = 1 LIMIT 1
        `);
        
        if (slotResult.rows.length === 0) {
            console.error('❌ No suitable slot found. Did you run seedDb.js?');
            process.exit(1);
        }
        const slotId = slotResult.rows[0].id;
        console.log(`🎯 Target Slot ID: ${slotId} (Capacity: 1 seat)`);

        // 2. Create 5 dummy users for the attack
        const users = [];
        for (let i = 0; i < 5; i++) {
            const res = await db.query(`
                INSERT INTO users (name, email) 
                VALUES ($1, $2) 
                RETURNING id`, 
                [`Tester ${i}`, `test${Date.now()}_${i}@example.com`]
            );
            users.push(res.rows[0].id);
        }
        console.log(`👥 Created ${users.length} dummy users to attack the slot.`);

        // 3. The Attack: Send 5 Booking Requests SIMULTANEOUSLY
        // We use fetch() to hit your running API
        console.log('🚀 Sending 5 simultaneous booking requests...');
        
        const requests = users.map(userId => {
            return fetch('http://localhost:5000/api/bookings/book', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: userId, slotId: slotId })
            }).then(res => res.json());
        });

        // Wait for all to finish
        const results = await Promise.all(requests);

        // 4. Analyze Results
        const successes = results.filter(r => r.status === 'SUCCESS').length;
        const failures = results.filter(r => r.status === 'FAILED').length;

        console.log('\n--- 📊 FINAL RESULTS ---');
        console.log(`✅ Successful Bookings: ${successes} (Should be exactly 1)`);
        console.log(`❌ Failed Bookings:     ${failures} (Should be exactly 4)`);

        if (successes === 1 && failures === 4) {
            console.log('\n🎉 TEST PASSED! Your system handles concurrency perfectly.');
        } else {
            console.log('\n⚠️ TEST FAILED. You might have overbooked!');
        }

        process.exit();

    } catch (err) {
        console.error('Test Error:', err);
        process.exit(1);
    }
};

runConcurrencyTest();