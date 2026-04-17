"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tripsRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const database_js_1 = require("../services/database.js");
const passService_js_1 = require("../services/passService.js");
const emailService_js_1 = require("../services/emailService.js");
const types_js_1 = require("../models/types.js");
const router = (0, express_1.Router)();
exports.tripsRouter = router;
const RegisterTripSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    name: zod_1.z.string().min(1),
    destination: zod_1.z.string().min(1),
    startDate: zod_1.z.string().datetime(),
    endDate: zod_1.z.string().datetime(),
    passportNumber: zod_1.z.string().optional(),
    stripePaymentId: zod_1.z.string().optional(),
});
router.post('/register', async (req, res) => {
    try {
        const data = RegisterTripSchema.parse(req.body);
        let userId;
        const existingUser = await getUserByEmail(data.email);
        if (existingUser) {
            userId = existingUser.id;
        }
        else {
            const user = await createUser(data.email, data.name);
            userId = user.id;
        }
        const trip = await (0, database_js_1.createTrip)({
            userId,
            destination: data.destination,
            startDate: new Date(data.startDate),
            endDate: new Date(data.endDate),
            state: types_js_1.TripState.PRE_TRIP,
            status: types_js_1.TripStatus.PENDING,
            passengerName: data.name,
            passportNumber: data.passportNumber,
            stripePaymentId: data.stripePaymentId,
        });
        const passSerial = await (0, passService_js_1.generateWalletPass)(trip.id, data.name, data.destination);
        await (0, emailService_js_1.sendConfirmationEmail)(data.email, data.name, trip.id);
        res.status(201).json({
            tripId: trip.id,
            passSerialNumber: passSerial,
            state: trip.state,
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: 'Invalid input', details: error.errors });
        }
        else {
            console.error('Trip registration error:', error);
            res.status(500).json({ error: 'Failed to register trip' });
        }
    }
});
router.get('/:id', async (req, res) => {
    try {
        const trip = await (0, database_js_1.getTripById)(req.params.id);
        if (!trip) {
            return res.status(404).json({ error: 'Trip not found' });
        }
        res.json(trip);
    }
    catch (error) {
        console.error('Get trip error:', error);
        res.status(500).json({ error: 'Failed to get trip' });
    }
});
router.post('/:id/state', async (req, res) => {
    try {
        const { state } = req.body;
        if (!Object.values(types_js_1.TripState).includes(state)) {
            return res.status(400).json({ error: 'Invalid state' });
        }
        const trip = await (0, database_js_1.updateTripState)(req.params.id, state);
        if (!trip) {
            return res.status(404).json({ error: 'Trip not found' });
        }
        res.json(trip);
    }
    catch (error) {
        console.error('Update trip state error:', error);
        res.status(500).json({ error: 'Failed to update trip state' });
    }
});
async function getUserByEmail(email) {
    const { getUserByEmail: dbGetUser } = await import('../services/database.js');
    return dbGetUser(email);
}
async function createUser(email, name) {
    const { createUser: dbCreateUser } = await import('../services/database.js');
    return dbCreateUser(email, name);
}
//# sourceMappingURL=trips.js.map