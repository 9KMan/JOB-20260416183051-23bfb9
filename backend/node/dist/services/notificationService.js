"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendPushNotification = sendPushNotification;
exports.sendFieldUpdate = sendFieldUpdate;
exports.sendImageUpdate = sendImageUpdate;
async function sendPushNotification(notification) {
    const passSerialNumber = notification.payload.passSerialNumber;
    const tripId = notification.payload.tripId;
    const payload = {
        aps: {
            alert: notification.payload.message || 'Your travel pass has been updated',
            'update-passes-url': `${process.env.API_BASE_URL || 'http://localhost:3000'}/wallet/v1`,
        },
        passSerialNumber,
        tripId,
        updateType: notification.type,
    };
    console.log('Sending APNs notification:', JSON.stringify(payload));
    if (!process.env.APNS_CERTIFICATE_PATH) {
        console.log('APNs certificate not configured, skipping push notification');
        return;
    }
    const deviceToken = notification.payload.deviceToken;
    if (!deviceToken) {
        console.log('No device token, skipping push notification');
        return;
    }
    console.log(`Would send push to device: ${deviceToken.substring(0, 10)}...`);
}
async function sendFieldUpdate(passSerialNumber, tripId, fields) {
    console.log(`Sending field update for ${passSerialNumber}:`, fields);
}
async function sendImageUpdate(passSerialNumber, tripId, imageType, imageUrl) {
    console.log(`Sending image update for ${passSerialNumber} (${imageType}): ${imageUrl}`);
}
//# sourceMappingURL=notificationService.js.map