import { NotificationRecord } from '../models/types.js';

interface APNsPayload {
 aps: {
    alert: string;
    'update-passes-url': string;
  };
  passSerialNumber?: string;
  tripId?: string;
  updateType?: string;
}

export async function sendPushNotification(notification: NotificationRecord): Promise<void> {
  const passSerialNumber = notification.payload.passSerialNumber as string;
  const tripId = notification.payload.tripId as string;

  const payload: APNsPayload = {
    aps: {
      alert: notification.payload.message as string || 'Your travel pass has been updated',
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

  const deviceToken = notification.payload.deviceToken as string;
  if (!deviceToken) {
    console.log('No device token, skipping push notification');
    return;
  }

  console.log(`Would send push to device: ${deviceToken.substring(0, 10)}...`);
}

export async function sendFieldUpdate(
  passSerialNumber: string,
  tripId: string,
  fields: Record<string, string>
): Promise<void> {
  console.log(`Sending field update for ${passSerialNumber}:`, fields);
}

export async function sendImageUpdate(
  passSerialNumber: string,
  tripId: string,
  imageType: string,
  imageUrl: string
): Promise<void> {
  console.log(`Sending image update for ${passSerialNumber} (${imageType}): ${imageUrl}`);
}