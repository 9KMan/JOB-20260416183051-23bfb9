"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.webhooksRouter = void 0;
const express_1 = require("express");
const stripe_1 = __importDefault(require("stripe"));
const database_js_1 = require("../services/database.js");
const types_js_1 = require("../models/types.js");
const emailService_js_1 = require("../services/emailService.js");
const router = (0, express_1.Router)();
exports.webhooksRouter = router;
const stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY || '');
router.post('/stripe', express_2.default.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || '');
    }
    catch (err) {
        const error = err;
        console.error('Webhook signature verification failed:', error.message);
        return res.status(400).send(`Webhook Error: ${error.message}`);
    }
    try {
        switch (event.type) {
            case 'checkout.session.completed': {
                const session = event.data.object;
                const tripId = session.metadata?.tripId;
                if (tripId) {
                    await (0, database_js_1.createOrder)({
                        tripId,
                        stripePaymentId: session.payment_intent,
                        amount: session.amount_total || 0,
                        currency: session.currency || 'usd',
                        status: 'paid',
                        metadata: session.metadata || {},
                    });
                    const trip = await (0, database_js_1.getTripById)(tripId);
                    if (trip) {
                        await (0, database_js_1.updateTripState)(tripId, types_js_1.TripState.IN_TRIP);
                        await (0, emailService_js_1.sendCharmReadyEmail)(trip.userId);
                    }
                }
                break;
            }
            case 'payment_intent.payment_failed': {
                const paymentIntent = event.data.object;
                console.log('Payment failed:', paymentIntent.id);
                break;
            }
        }
        res.json({ received: true });
    }
    catch (error) {
        console.error('Stripe webhook error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
});
const express_2 = __importDefault(require("express"));
//# sourceMappingURL=webhooks.js.map