"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationsRouter = void 0;
const express_1 = require("express");
const database_js_1 = require("../services/database.js");
const notificationService_js_1 = require("../services/notificationService.js");
const router = (0, express_1.Router)();
exports.notificationsRouter = router;
router.get('/pending', async (_req, res) => {
    try {
        const notifications = await (0, database_js_1.getPendingNotifications)();
        res.json(notifications);
    }
    catch (error) {
        console.error('Get pending notifications error:', error);
        res.status(500).json({ error: 'Failed to get pending notifications' });
    }
});
router.post('/send/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const pending = await (0, database_js_1.getPendingNotifications)();
        const notification = pending.find(n => n.id === id);
        if (!notification) {
            return res.status(404).json({ error: 'Notification not found or not pending' });
        }
        await (0, notificationService_js_1.sendPushNotification)(notification);
        await (0, database_js_1.markNotificationSent)(id);
        res.json({ success: true });
    }
    catch (error) {
        console.error('Send notification error:', error);
        res.status(500).json({ error: 'Failed to send notification' });
    }
});
router.post('/send-all', async (_req, res) => {
    try {
        const pending = await (0, database_js_1.getPendingNotifications)();
        for (const notification of pending) {
            try {
                await (0, notificationService_js_1.sendPushNotification)(notification);
                await (0, database_js_1.markNotificationSent)(notification.id);
            }
            catch (error) {
                console.error(`Failed to send notification ${notification.id}:`, error);
            }
        }
        res.json({ success: true, sent: pending.length });
    }
    catch (error) {
        console.error('Send all notifications error:', error);
        res.status(500).json({ error: 'Failed to send notifications' });
    }
});
//# sourceMappingURL=notifications.js.map