import cron from 'node-cron';
import { getTripById, updateTripState, createNotification } from './database.js';
import { sendFieldUpdate } from './notificationService.js';
import { TripState } from '../models/types.js';

export function initScheduler(): void {
  cron.schedule('0 9 * * *', async () => {
    console.log('Running daily notification job');
    await sendDailyNotifications();
  });

  cron.schedule('*/15 * * * *', async () => {
    await checkAndUpdateTripStates();
  });

  console.log('Scheduler initialized');
}

async function sendDailyNotifications(): Promise<void> {
  console.log('Sending daily notifications for active trips');
}

async function checkAndUpdateTripStates(): Promise<void> {
  console.log('Checking trip state transitions');
}

export async function scheduleStateTransition(
  tripId: string,
  targetState: TripState,
  scheduledFor: Date
): Promise<void> {
  await createNotification({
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

export async function triggerStateChange(tripId: string, newState: TripState): Promise<void> {
  const trip = await getTripById(tripId);
  if (!trip) {
    throw new Error('Trip not found');
  }

  await updateTripState(tripId, newState);

  const fieldUpdates: Record<string, string> = {};

  switch (newState) {
    case TripState.IN_TRIP:
      fieldUpdates['tripStatus'] = 'in-trip';
      break;
    case TripState.BETWEEN_TRIPS:
      fieldUpdates['tripStatus'] = 'between-trips';
      break;
  }

  if (Object.keys(fieldUpdates).length > 0) {
    await sendFieldUpdate('', tripId, fieldUpdates);
  }

  console.log(`Trip ${tripId} transitioned to ${newState}`);
}