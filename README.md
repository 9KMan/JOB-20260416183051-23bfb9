# Apple/Google Wallet Pass System for Travel Product

A backend system for generating and managing Apple Wallet passes (.pkpass) with state machine transitions, push notifications, and trip registration.

## Architecture

```
backend/node/           Node.js/Express REST API
  src/routes/          API endpoints
  src/services/         Business logic (passes, trips, notifications)
  src/middleware/       Auth, rate limiting
  src/models/           TypeScript types
  src/utils/            Utilities

backend/python/         Python pass generation (PassKit)
  pass_generator/       .pkpass file generation

frontend/pages/         Simple unwrap page
apple-wallet/           Pass assets (icons, logos)
```

## Tech Stack

| Component             | Technology                     |
|-----------------------|--------------------------------|
| Backend API           | Node.js, Express, TypeScript   |
| Pass Generation       | Python, PassKit                |
| Database              | PostgreSQL (Supabase)          |
| Push Notifications    | APNs (Apple Push Notification) |
| Payments              | Stripe Webhooks                |
| Email                 | Resend                         |
| Deployment            | Vercel (Node), PythonAnywhere  |

## System Components

### 1. Wallet Pass System
- Apple .pkpass generation (Poster Event Ticket format)
- Pass structure: logo, icon, strip image, barcodes
- Background update support via APNs

### 2. Server-side State Machine
- **pre-trip**: Initial state after trip registration
- **in-trip**: Active during travel dates
- **between-trips**: Multi-trip support

### 3. Push Notifications
- Field updates on state transitions
- Image updates per state
- Daily scheduled notifications (1/day during trip)

### 4. Apple Web Service Endpoints (5 REST endpoints)
1. `GET /passes/{serialNumber}` - Fetch pass by serial
2. `GET /passes/{serialNumber}/devices/{deviceID}/logs` - Device logs
3. `POST /passes/{serialNumber}/devices/{deviceID}/registrations` - Register device
4. `DELETE /passes/{serialNumber}/devices/{deviceID}/registrations` - Unregister device
5. `GET /passes/update` - Updated passes since timestamp

### 5. Stripe Integration
- Webhook handler for payment events
- Order creation on successful payment
- Trip metadata extraction from Stripe

### 6. Trip Registration
- Name and passport collection
- Destination and dates from Stripe metadata
- Pass generation upon registration

### 7. Transactional Emails (Resend)
- Booking confirmation
- Charm ready notification
- Wallet-not-added fallback

### 8. Unwrap Page
- Visual pass presentation page

## API Endpoints

| Method | Path                           | Description                    |
|--------|--------------------------------|--------------------------------|
| POST   | /api/trips/register            | Register new trip               |
| GET    | /api/trips/:id                 | Get trip details                |
| POST   | /api/passes/generate           | Generate wallet pass            |
| POST   | /api/passes/update             | Update pass fields              |
| POST   | /api/notifications/send        | Send push notification          |
| POST   | /api/webhooks/stripe           | Stripe webhook handler          |
| POST   | /api/emails/send               | Send transactional email        |
| GET    | /api/health                    | Health check                    |

## Apple Wallet Endpoints

| Method | Path                                              | Description              |
|--------|---------------------------------------------------|--------------------------|
| GET    | /wallet/v1/passType/pass.com.travelapp/:serial   | Get pass                 |
| GET    | /wallet/v1/devices/:deviceID/registrations/:serial | Get passes for device   |
| POST   | /wallet/v1/devices/:deviceID/registrations/:serial | Register for updates    |
| DELETE | /wallet/v1/devices/:deviceID/registrations/:serial | Unregister               |
| GET    | /wallet/v1/passes/pass.com.travelapp             | Updated passes           |

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://...
STRIPE_WEBHOOK_SECRET=whsec_...
APNS_KEY_ID=...
APNS_TEAM_ID=...
APNS_CERTIFICATE_PATH=./certs/apns.pem
RESEND_API_KEY=re_...
```

## Quick Start

```bash
# Backend
cd backend/node
npm install
npm run dev

# Pass Generator
cd backend/python
pip install -r requirements.txt
python pass_generator/generate_pass.py
```

## State Machine

```
pre-trip ──────► in-trip ──────► between-trips
   │                 │                 │
   ▼                 ▼                 ▼
[push fields]   [daily notify]    [next trip]
```

## Notes

- MVP: Apple Wallet only (Google Wallet post-MVP)
- Pass format: Poster Event Ticket
- APNs for push field updates and images
- Daily notification schedule: 9:00 AM local time during trip