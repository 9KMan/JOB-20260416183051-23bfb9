"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initScheduler = initScheduler;
exports.scheduleStateTransition = scheduleStateTransition;
exports.triggerStateChange = triggerStateChange;
const node_cron_1 = __importDefault(require("node-cron"));
const database_js_1 = require("./database.js");
const notificationService_js_1 = require("./notificationService.js");
const types_js_1 = require("../models/types.js");
function initScheduler() {
    node_cron_1.default.schedule('0 9 * * *', async () => {
        console.log('Running daily notification job');
        await sendDailyNotifications();
    });
    node_cron_1.default.schedule('*/15 * * * *', async () => {
        await checkAndUpdateTripStates();
    });
    console.log('Scheduler initialized');
}
async function sendDailyNotifications() {
    console.log('Sending daily notifications for active trips');
}
async function checkAndUpdateTripStates() {
    console.log('Checking trip state transitions');
}
async function scheduleStateTransition(tripId, targetState, scheduledFor) {
    await (0, database_js_1.createNotification)({
        tripId,
        type: 'state_change',
        payload: {
            targetState,
            passSerialNumber: '',
            tripId,
        },
        scheduledFor,
        status: 'pending',
    });
}
async function triggerStateChange(tripId, newState) {
    const trip = await (0, database_js_1.getTripById)(tripId);
    if (!trip) {
        throw new Error('Trip not found');
    }
    await (0, database_js_1.updateTripState)(tripId, newState);
    const fieldUpdates = {};
    switch (newState) {
        case types_js_1.TripState.IN_TRIP:
            fieldUpdates['tripStatus'] = 'in-trip';
            break;
        case types_js_1.TripState.BETWEEN_TRIPS:
            fieldUpdates['tripStatus'] = 'between-trips';
            break;
    }
    if (Object.keys(fieldUpdates).length > 0) {
        await (0, notificationService_js_1.sendFieldUpdate)('', tripId, fieldUpdates);
    }
    console.log(`Trip ${tripId} transitioned to ${newState}`);
}
//# sourceMappingURL=scheduler.js.map