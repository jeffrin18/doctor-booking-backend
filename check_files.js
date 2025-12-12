const fs = require('fs');
const path = require('path');

console.log('🔍 Checking file structure...\n');

const routesPath = path.join(__dirname, 'src', 'routes');
const controllerPath = path.join(__dirname, 'src', 'controllers');

// Check Routes Folder
if (fs.existsSync(routesPath)) {
    console.log(`✅ Routes folder found at: ${routesPath}`);
    console.log('   Files inside:');
    fs.readdirSync(routesPath).forEach(file => {
        console.log(`   - ${file}`);
    });
} else {
    console.log(`❌ Routes folder MISSING at: ${routesPath}`);
}

console.log('\n-------------------\n');

// Check Controllers Folder
if (fs.existsSync(controllerPath)) {
    console.log(`✅ Controllers folder found at: ${controllerPath}`);
    console.log('   Files inside:');
    fs.readdirSync(controllerPath).forEach(file => {
        console.log(`   - ${file}`);
    });
} else {
    console.log(`❌ Controllers folder MISSING at: ${controllerPath}`);
}