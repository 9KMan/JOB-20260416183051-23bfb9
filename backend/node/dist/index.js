"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const trips_js_1 = require("./routes/trips.js");
const passes_js_1 = require("./routes/passes.js");
const wallet_js_1 = require("./routes/wallet.js");
const webhooks_js_1 = require("./routes/webhooks.js");
const notifications_js_1 = require("./routes/notifications.js");
const emails_js_1 = require("./routes/emails.js");
const health_js_1 = require("./routes/health.js");
const database_js_1 = require("./services/database.js");
const scheduler_js_1 = require("./services/scheduler.js");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({ origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'] }));
app.use(express_1.default.json());
app.use('/api/trips', trips_js_1.tripsRouter);
app.use('/api/passes', passes_js_1.passesRouter);
app.use('/wallet/v1', wallet_js_1.walletRouter);
app.use('/api/webhooks', webhooks_js_1.webhooksRouter);
app.use('/api/notifications', notifications_js_1.notificationsRouter);
app.use('/api/emails', emails_js_1.emailsRouter);
app.use('/api/health', health_js_1.healthRouter);
app.use((err, _req, res, _next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});
async function start() {
    try {
        await (0, database_js_1.initDatabase)();
        (0, scheduler_js_1.initScheduler)();
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    }
    catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}
start();
//# sourceMappingURL=index.js.map