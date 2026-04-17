import { Pool } from 'pg';
import { Trip, Pass, User, Order, NotificationRecord, TripState, TripStatus } from '../models/types.js';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function initDatabase(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        apple_device_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS trips (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        destination VARCHAR(255) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        state VARCHAR(50) DEFAULT 'pre-trip',
        status VARCHAR(50) DEFAULT 'pending',
        passenger_name VARCHAR(255) NOT NULL,
        passport_number VARCHAR(100),
        stripe_payment_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS passes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        trip_id UUID REFERENCES trips(id),
        serial_number VARCHAR(255) UNIQUE NOT NULL,
        device_id VARCHAR(255),
        pass_type_identifier VARCHAR(255) DEFAULT 'pass.com.travelapp',
        pass_data BYTEA,
        last_updated TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        trip_id UUID REFERENCES trips(id),
        stripe_payment_id VARCHAR(255) UNIQUE NOT NULL,
        amount INTEGER NOT NULL,
        currency VARCHAR(10) DEFAULT 'usd',
        status VARCHAR(50) DEFAULT 'pending',
        metadata JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        trip_id UUID REFERENCES trips(id),
        type VARCHAR(50) NOT NULL,
        payload JSONB NOT NULL,
        sent_at TIMESTAMP,
        scheduled_for TIMESTAMP,
        status VARCHAR(50) DEFAULT 'pending'
      );

      CREATE INDEX IF NOT EXISTS idx_trips_user_id ON trips(user_id);
      CREATE INDEX IF NOT EXISTS idx_passes_trip_id ON passes(trip_id);
      CREATE INDEX IF NOT EXISTS idx_passes_serial ON passes(serial_number);
      CREATE INDEX IF NOT EXISTS idx_orders_stripe ON orders(stripe_payment_id);
    `);
  } finally {
    client.release();
  }
}

export async function createUser(email: string, name: string): Promise<User> {
  const result = await pool.query(
    'INSERT INTO users (email, name) VALUES ($1, $2) RETURNING *',
    [email, name]
  );
  return mapRowToUser(result.rows[0]);
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] ? mapRowToUser(result.rows[0]) : null;
}

export async function createTrip(trip: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>): Promise<Trip> {
  const result = await pool.query(
    `INSERT INTO trips (user_id, destination, start_date, end_date, state, status, passenger_name, passport_number, stripe_payment_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
    [
      trip.userId, trip.destination, trip.startDate, trip.endDate,
      trip.state, trip.status, trip.passengerName, trip.passportNumber, trip.stripePaymentId
    ]
  );
  return mapRowToTrip(result.rows[0]);
}

export async function getTripById(id: string): Promise<Trip | null> {
  const result = await pool.query('SELECT * FROM trips WHERE id = $1', [id]);
  return result.rows[0] ? mapRowToTrip(result.rows[0]) : null;
}

export async function updateTripState(tripId: string, state: TripState): Promise<Trip | null> {
  const result = await pool.query(
    'UPDATE trips SET state = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
    [state, tripId]
  );
  return result.rows[0] ? mapRowToTrip(result.rows[0]) : null;
}

export async function createPass(tripId: string, serialNumber: string, passData?: Buffer): Promise<Pass> {
  const result = await pool.query(
    'INSERT INTO passes (trip_id, serial_number, pass_data) VALUES ($1, $2, $3) RETURNING *',
    [tripId, serialNumber, passData]
  );
  return mapRowToPass(result.rows[0]);
}

export async function getPassBySerial(serialNumber: string): Promise<Pass | null> {
  const result = await pool.query('SELECT * FROM passes WHERE serial_number = $1', [serialNumber]);
  return result.rows[0] ? mapRowToPass(result.rows[0]) : null;
}

export async function updatePassData(serialNumber: string, passData: Buffer): Promise<Pass | null> {
  const result = await pool.query(
    'UPDATE passes SET pass_data = $1, last_updated = CURRENT_TIMESTAMP WHERE serial_number = $2 RETURNING *',
    [passData, serialNumber]
  );
  return result.rows[0] ? mapRowToPass(result.rows[0]) : null;
}

export async function registerDeviceForPass(serialNumber: string, deviceId: string): Promise<void> {
  await pool.query(
    'UPDATE passes SET device_id = $1 WHERE serial_number = $2',
    [deviceId, serialNumber]
  );
}

export async function unregisterDevice(serialNumber: string, deviceId: string): Promise<void> {
  await pool.query(
    'UPDATE passes SET device_id = NULL WHERE serial_number = $1 AND device_id = $2',
    [serialNumber, deviceId]
  );
}

export async function createOrder(order: Omit<Order, 'id' | 'createdAt'>): Promise<Order> {
  const result = await pool.query(
    'INSERT INTO orders (trip_id, stripe_payment_id, amount, currency, status, metadata) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [order.tripId, order.stripePaymentId, order.amount, order.currency, order.status, order.metadata]
  );
  return mapRowToOrder(result.rows[0]);
}

export async function getOrderByStripeId(stripePaymentId: string): Promise<Order | null> {
  const result = await pool.query('SELECT * FROM orders WHERE stripe_payment_id = $1', [stripePaymentId]);
  return result.rows[0] ? mapRowToOrder(result.rows[0]) : null;
}

export async function createNotification(
  notification: Omit<NotificationRecord, 'id'>
): Promise<NotificationRecord> {
  const result = await pool.query(
    'INSERT INTO notifications (trip_id, type, payload, sent_at, scheduled_for, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [
      notification.tripId, notification.type, notification.payload,
      notification.sentAt, notification.scheduledFor, notification.status
    ]
  );
  return mapRowToNotification(result.rows[0]);
}

export async function getPendingNotifications(): Promise<NotificationRecord[]> {
  const result = await pool.query(
    "SELECT * FROM notifications WHERE status = 'pending' AND scheduled_for <= CURRENT_TIMESTAMP"
  );
  return result.rows.map(mapRowToNotification);
}

export async function markNotificationSent(id: string): Promise<void> {
  await pool.query(
    "UPDATE notifications SET status = 'sent', sent_at = CURRENT_TIMESTAMP WHERE id = $1",
    [id]
  );
}

interface DbRow {
  id: string;
  email?: string;
  name?: string;
  apple_device_id?: string;
  created_at: Date;
  user_id?: string;
  destination?: string;
  start_date?: Date;
  end_date?: Date;
  state?: string;
  status?: string;
  passenger_name?: string;
  passport_number?: string;
  stripe_payment_id?: string;
  updated_at?: Date;
  trip_id?: string;
  serial_number?: string;
  device_id?: string;
  pass_type_identifier?: string;
  pass_data?: Buffer;
  last_updated?: Date;
  stripe_payment_id2?: string;
  amount?: number;
  currency?: string;
  metadata?: Record<string, unknown>;
  type?: string;
  payload?: Record<string, unknown>;
  sent_at?: Date;
  scheduled_for?: Date;
}

function mapRowToUser(row: DbRow): User {
  return {
    id: row.id ?? '',
    email: row.email ?? '',
    name: row.name ?? '',
    appleDeviceId: row.apple_device_id,
    createdAt: row.created_at ?? new Date(),
  };
}

function mapRowToTrip(row: DbRow): Trip {
  return {
    id: row.id ?? '',
    userId: row.user_id ?? '',
    destination: row.destination ?? '',
    startDate: row.start_date ?? new Date(),
    endDate: row.end_date ?? new Date(),
    state: (row.state as TripState) ?? TripState.PRE_TRIP,
    status: (row.status as TripStatus) ?? TripStatus.PENDING,
    passengerName: row.passenger_name ?? '',
    passportNumber: row.passport_number,
    stripePaymentId: row.stripe_payment_id,
    createdAt: row.created_at ?? new Date(),
    updatedAt: row.updated_at ?? new Date(),
  };
}

function mapRowToPass(row: DbRow): Pass {
  return {
    id: row.id ?? '',
    tripId: row.trip_id ?? '',
    serialNumber: row.serial_number ?? '',
    deviceId: row.device_id,
    passTypeIdentifier: row.pass_type_identifier ?? 'pass.com.travelapp',
    passData: row.pass_data,
    lastUpdated: row.last_updated,
    createdAt: row.created_at ?? new Date(),
  };
}

function mapRowToOrder(row: DbRow): Order {
  return {
    id: row.id ?? '',
    tripId: row.trip_id ?? '',
    stripePaymentId: row.stripe_payment_id ?? row.stripe_payment_id2 ?? '',
    amount: row.amount ?? 0,
    currency: row.currency ?? 'usd',
    status: (row.status as Order['status']) ?? 'pending',
    metadata: row.metadata,
    createdAt: row.created_at ?? new Date(),
  };
}

function mapRowToNotification(row: DbRow): NotificationRecord {
  return {
    id: row.id ?? '',
    tripId: row.trip_id ?? '',
    type: (row.type as NotificationRecord['type']) ?? 'state_change',
    payload: row.payload ?? {},
    sentAt: row.sent_at,
    scheduledFor: row.scheduled_for,
    status: (row.status as NotificationRecord['status']) ?? 'pending',
  };
}

export { pool };