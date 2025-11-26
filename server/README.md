A.U.G Homes — Server

This folder contains an Express + TypeScript API that uses Firebase Admin (Firestore + Storage) for persistence and uploads.

Quick start

1. Copy `server/.env.example` -> `server/.env` and fill values (Firebase service account, storage bucket, SendGrid/Twilio keys, ADMIN_EMAIL).
2. Install dependencies:

```bash
npm install
```

3. Start in development:

```bash
npm run dev
```

Notes
- The server exposes the following collections: `properties`, `payments`, `tenancies`, `complaints`, `messages`, `documents`.
- Uploads go to Firebase Storage via `/api/uploads/file` and require Firebase auth.
- Many write endpoints require a valid Firebase ID token (Bearer) — see `server/src/middleware/verifyFirebase.ts`.
- Notification hooks use SendGrid and Twilio; set `SENDGRID_API_KEY`, `TWILIO_*` and `ADMIN_EMAIL` in `.env` to enable.

Test helpers
- `server/scripts/verify_notifications.js` exercises mock payment and complaint endpoints to trigger notifications.
AugHomes server (minimal scaffold)

This folder contains a minimal Express + TypeScript backend scaffold for the AugHomes project.

Features included:
- MongoDB (Mongoose) models for User, Property and Payment
- Auth endpoints: `/api/auth/register`, `/api/auth/login` (JWT)
- Property CRUD endpoints: `/api/properties`
- File uploads to S3: `/api/uploads/file` (multipart/form-data; returns URL)
- Mock Paystack flow: `/api/payments/initiate`, `/api/payments/mock-checkout`, `/api/payments/webhook`

Quick start (development):

1. Install dependencies

```bash
cd server
npm install
```

2. Copy `.env.example` to `.env` and set values (MongoDB URI, AWS creds, S3 bucket, etc.)

3. Start dev server

```bash
npm run dev
```

Notes:
- This is a minimal scaffold to get you started. It uses an S3 upload helper (aws-sdk v2) and a simple mock payments flow for local testing.
- For production, secure your env vars and consider using signed S3 URLs and a real payments provider integration.
