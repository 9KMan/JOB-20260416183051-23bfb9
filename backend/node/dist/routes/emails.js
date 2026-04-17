"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailsRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const emailService_js_1 = require("../services/emailService.js");
const router = (0, express_1.Router)();
exports.emailsRouter = router;
const SendEmailSchema = zod_1.z.object({
    to: zod_1.z.string().email(),
    type: zod_1.z.enum(['confirmation', 'charm_ready', 'wallet_not_added']),
    data: zod_1.z.record(zod_1.z.any()).optional(),
});
router.post('/send', async (req, res) => {
    try {
        const { to, type, data } = SendEmailSchema.parse(req.body);
        switch (type) {
            case 'confirmation':
                await (0, emailService_js_1.sendConfirmationEmail)(to, data?.name || 'Traveler', data?.tripId);
                break;
            case 'charm_ready':
                await (0, emailService_js_1.sendCharmReadyEmail)(to);
                break;
            case 'wallet_not_added':
                await (0, emailService_js_1.sendWalletNotAddedEmail)(to, data?.passLink);
                break;
        }
        res.json({ success: true });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({ error: 'Invalid input', details: error.errors });
        }
        else {
            console.error('Send email error:', error);
            res.status(500).json({ error: 'Failed to send email' });
        }
    }
});
//# sourceMappingURL=emails.js.map