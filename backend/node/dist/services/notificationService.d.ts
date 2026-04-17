import { NotificationRecord } from '../models/types.js';
export declare function sendPushNotification(notification: NotificationRecord): Promise<void>;
export declare function sendFieldUpdate(passSerialNumber: string, tripId: string, fields: Record<string, string>): Promise<void>;
export declare function sendImageUpdate(passSerialNumber: string, tripId: string, imageType: string, imageUrl: string): Promise<void>;
//# sourceMappingURL=notificationService.d.ts.map