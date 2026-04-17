# Apple/Google Wallet Pass System for Travel Product - Proposal

## Understanding

We need to build a comprehensive backend system for Apple Wallet passes (.pkpass) that manages the complete travel lifecycle from registration through trip completion. The system includes:

1. **Wallet Pass System** - Apple .pkpass generation (Poster Event Ticket format)
2. **State Machine** - Trip lifecycle: pre-trip → in-trip → between-trips
3. **Push Updates** - APNs for field and image updates on state transitions
4. **Daily Notifications** - One scheduled notification per day during active trips
5. **Apple Web Service** - 5 REST endpoints for pass updates per Apple's specifications
6. **Stripe Integration** - Webhook handler for payments with order creation
7. **Trip Registration** - Passenger info + passport collection, dest/dates from Stripe
8. **Transactional Emails** - Confirmation, charm ready, wallet-not-added fallback via Resend
9. **Unwrap Page** - Visual pass presentation for adding to Apple Wallet

## Technical Approach

### Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend      │     │   Node.js API   │     │  Python Pass    │
│   (Pages)       │────▶│   (Express)     │────▶│  Generator      │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │   PostgreSQL    │
                        │   (Supabase)    │
                        └─────────────────┘
                               │
         ┌─────────────────────┼─────────────────────┐
         ▼                     ▼                     ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     Stripe      │    │     APNs        │    │    Resend       │
│   (Webhooks)    │    │  (Push Notif)   │    │   (Email)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Tech Stack

| Component         | Technology                          |
|-------------------|-------------------------------------|
| Backend API       | Node.js, Express, TypeScript        |
| Pass Generation   | Python 3.9+, PassKit                |
| Database          | PostgreSQL (Supabase)               |
| Push Notifications| APNs (Apple Push Notification)      |
| Payments          | Stripe (webhooks)                   |
| Email             | Resend                              |
| Scheduler         | node-cron                           |

### API Endpoints

#### Trip Management
- `POST /api/trips/register` - Register new trip with passenger details
- `GET /api/trips/:id` - Get trip details
- `POST /api/trips/:id/state` - Update trip state

#### Pass Management
- `POST /api/passes/generate` - Generate new wallet pass
- `POST /api/passes/update` - Queue pass field/image update
- `GET /api/passes/:serialNumber` - Get pass by serial

#### Apple Wallet Web Service (5 endpoints)
1. `GET /wallet/v1/passType/pass.com.travelapp/:serial` - Fetch pass
2. `GET /wallet/v1/devices/:deviceID/registrations/pass.com.travelapp` - Get passes for device
3. `POST /wallet/v1/devices/:deviceID/registrations/pass.com.travelapp/:serial` - Register device
4. `DELETE /wallet/v1/devices/:deviceID/registrations/pass.com.travelapp/:serial` - Unregister
5. `GET /wallet/v1/passes/pass.com.travelapp` - Updated passes since timestamp

#### Notifications
- `GET /api/notifications/pending` - List pending notifications
- `POST /api/notifications/send/:id` - Send single notification
- `POST /api/notifications/send-all` - Process all pending

#### Stripe Webhooks
- `POST /api/webhooks/stripe` - Handle checkout.session.completed, payment_intent.failed

#### Email
- `POST /api/emails/send` - Send transactional email

### State Machine

```
    ┌──────────────┐
    │   PRE_TRIP   │ (Initial state after registration)
    └──────┬───────┘
           │ Stripe payment successful
           ▼
    ┌──────────────┐
    │   IN_TRIP    │ (Active travel)
    └──────┬───────┘
           │ Trip end date reached
           ▼
    ┌─────────────────┐
    │ BETWEEN_TRIPS   │ (Multi-trip support)
    └─────────────────┘
           │
           ▼ (Next trip starts)
    ┌──────────────┐
    │   IN_TRIP    │
    └──────────────┘
```

### Pass Update Flow

1. State transition triggered (scheduled or manual)
2. Pass fields updated in database
3. APNs push sent to registered devices
4. Apple Wallet contacts `/wallet/v1/passes/pass.com.travelapp` for updates
5. Pass data regenerated with new fields

## Implementation Details

### Database Schema

Tables: users, trips, passes, orders, notifications

### Pass Structure

Poster Event Ticket format with:
- Header: destination
- Primary: passenger name
- Secondary: trip ID
- Auxiliary: date
- QR barcode with serial number

### Email Templates

1. **Confirmation** - Sent on successful registration
2. **Charm Ready** - Sent when payment confirmed, pass ready
3. **Wallet Not Added** - Fallback reminder if pass not added

## Milestones

1. **Core Infrastructure** - Database schema, Node.js setup, Python pass generator
2. **Trip Registration** - Registration flow, Stripe webhook, pass generation
3. **Wallet Integration** - All 5 Apple endpoints, device registration
4. **Push & Notifications** - APNs integration, daily scheduler, state transitions
5. **Email & Polish** - All email templates, unwrap page, testing

## Timeline

4-6 weeks for full MVP implementation with ongoing enhancements.

## Why This Approach

- **Node.js + Python**: Node for API orchestration, Python for pass generation (PassKit is well-documented in Python)
- **State Machine**: Clean separation of trip phases enables proper notification scheduling
- **APNs**: Direct push updates without requiring the app to poll
- **Supabase**: PostgreSQL provides reliable structured data with good scaling potential