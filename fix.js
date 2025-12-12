const fs = require('fs');
const path = require('path');

// 1. Fix the Controller
const controllerPath = path.join(__dirname, 'src', 'controllers', 'doctorController.js');
const controllerCode = `const db = require('../config/db');

exports.getDoctors = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM doctors ORDER BY name');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
};

exports.getDoctorSlots = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query(
            'SELECT * FROM slots WHERE doctor_id = $1 ORDER BY start_time', 
            [id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server Error' });
    }
};`;

// 2. Fix the Route
const routePath = path.join(__dirname, 'src', 'routes', 'doctorRoutes.js');
const routeCode = `const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');

router.get('/', doctorController.getDoctors);
router.get('/:id/slots', doctorController.getDoctorSlots);

module.exports = router;`;

// Write the files
try {
    fs.writeFileSync(controllerPath, controllerCode);
    console.log('✅ FIXED: src/controllers/doctorController.js');
    
    fs.writeFileSync(routePath, routeCode);
    console.log('✅ FIXED: src/routes/doctorRoutes.js');
    
    console.log('\n🎉 REPAIRS COMPLETE. Please run: node server.js');
} catch (err) {
    console.error('❌ Error fixing files:', err);
}