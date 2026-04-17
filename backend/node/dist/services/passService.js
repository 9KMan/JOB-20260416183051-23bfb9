"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateWalletPass = generateWalletPass;
exports.updatePassFields = updatePassFields;
const child_process_1 = require("child_process");
const uuid_1 = require("uuid");
const database_js_1 = require("./database.js");
async function generateWalletPass(tripId, passengerName, destination) {
    const serialNumber = `TRAVEL-${(0, uuid_1.v4)().substring(0, 8).toUpperCase()}`;
    return new Promise((resolve, reject) => {
        const pythonProcess = (0, child_process_1.spawn)('python3', [
            '/home/deploy/squad/build-worker/JOB-20260416183051-23bfb9/backend/python/pass_generator/generate_pass.py',
            '--serial', serialNumber,
            '--name', passengerName,
            '--destination', destination,
            '--trip-id', tripId,
        ]);
        let output = '';
        let errorOutput = '';
        pythonProcess.stdout.on('data', (data) => {
            output += data.toString();
        });
        pythonProcess.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });
        pythonProcess.on('close', async (code) => {
            if (code === 0) {
                const passData = Buffer.from(output, 'base64');
                await (0, database_js_1.createPass)(tripId, serialNumber, passData);
                resolve(serialNumber);
            }
            else {
                console.error('Pass generation error:', errorOutput);
                reject(new Error(`Pass generation failed with code ${code}`));
            }
        });
    });
}
async function updatePassFields(serialNumber, fields, images) {
    const pass = await (0, database_js_1.getPassBySerial)(serialNumber);
    if (!pass) {
        throw new Error('Pass not found');
    }
    console.log(`Updating pass ${serialNumber} with fields:`, fields);
    if (images) {
        console.log(`Updating pass ${serialNumber} with images:`, images);
    }
}
//# sourceMappingURL=passService.js.map