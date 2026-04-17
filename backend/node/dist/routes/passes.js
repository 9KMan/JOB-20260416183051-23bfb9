"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.passesRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const database_js_1 = require("../services/database.js");
const passService_js_1 = require("../services/passService.js");
const router = (0, express_1.Router)();
exports.passesRouter = router;
const GeneratePassSchema = zod_1.z.object({
    tripId: zod_1.z.string().uuid(),
    passengerName: zod_1.z.string().min(1),
    destination: zod_1.z.string().min(1),
});
const UpdatePassSchema = zod_1.z.object({
    serialNumber: zod_1.z.string(),
    fields: zod_1.z.record(zod_1.z.string()).optional(),
    images: zod_1.z.record(zod_1.z.string()).optional(),
});
router.post('/generate', async (req, res) => {
    try {
        const data = GeneratePassSchema.parse(req.body);
        const serialNumber = await (0, passService_js_1.generateWalletPass)(data.tripId, data.passengerName, data.destination);
        res.status(201).json({ serialNumber });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: 'Invalid input', details: error.errors });
        }
        else {
            console.error('Generate pass error:', error);
            res.status(500).json({ error: 'Failed to generate pass' });
        }
    }
});
router.post('/update', async (req, res) => {
    try {
        const data = UpdatePassSchema.parse(req.body);
        const pass = await (0, database_js_1.getPassBySerial)(data.serialNumber);
        if (!pass) {
            return res.status(404).json({ error: 'Pass not found' });
        }
        res.json({ success: true, message: 'Pass update queued' });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: 'Invalid input', details: error.errors });
        }
        else {
            console.error('Update pass error:', error);
            res.status(500).json({ error: 'Failed to update pass' });
        }
    }
});
router.get('/:serialNumber', async (req, res) => {
    try {
        const pass = await (0, database_js_1.getPassBySerial)(req.params.serialNumber);
        if (!pass) {
            return res.status(404).json({ error: 'Pass not found' });
        }
        res.json(pass);
    }
    catch (error) {
        console.error('Get pass error:', error);
        res.status(500).json({ error: 'Failed to get pass' });
    }
});
//# sourceMappingURL=passes.js.map