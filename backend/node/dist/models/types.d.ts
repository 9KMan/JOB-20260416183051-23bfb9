export declare enum TripState {
    PRE_TRIP = "pre-trip",
    IN_TRIP = "in-trip",
    BETWEEN_TRIPS = "between-trips"
}
export declare enum TripStatus {
    PENDING = "pending",
    ACTIVE = "active",
    COMPLETED = "completed",
    CANCELLED = "cancelled"
}
export interface Trip {
    id: string;
    userId: string;
    destination: string;
    startDate: Date;
    endDate: Date;
    state: TripState;
    status: TripStatus;
    passengerName: string;
    passportNumber?: string;
    stripePaymentId?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface Pass {
    id: string;
    tripId: string;
    serialNumber: string;
    deviceId?: string;
    passTypeIdentifier: string;
    passData?: Buffer;
    lastUpdated?: Date;
    createdAt: Date;
}
export interface User {
    id: string;
    email: string;
    name: string;
    appleDeviceId?: string;
    createdAt: Date;
}
export interface Order {
    id: string;
    tripId: string;
    stripePaymentId: string;
    amount: number;
    currency: string;
    status: 'pending' | 'paid' | 'failed' | 'refunded';
    metadata?: Record<string, unknown>;
    createdAt: Date;
}
export interface NotificationRecord {
    id: string;
    tripId: string;
    type: 'field_update' | 'image_update' | 'daily' | 'state_change';
    payload: Record<string, unknown>;
    sentAt?: Date;
    scheduledFor?: Date;
    status: 'pending' | 'sent' | 'failed';
}
export interface PassUpdatePayload {
    serialNumber: string;
    passTypeIdentifier: string;
    updates: {
        fields?: Record<string, string>;
        images?: Record<string, string>;
    };
}
//# sourceMappingURL=types.d.ts.map