# A.U.G Homes — Local Development

Quick start for local development and testing the server + frontend features (Firebase, realtime, notifications).

Prerequisites
- Node.js (18+ recommended)
- npm
- A Firebase project (for Admin + Auth + Storage) if you want full features

Setup (one-liner)

```bash
# from project root
npm run setup
```

Environment

- Copy `server/.env.example` -> `server/.env` and fill values (Firebase service account, storage bucket, SendGrid/Twilio keys, ADMIN_EMAIL).
- For the frontend create `.env` with at least:

```
VITE_API_BASE=http://localhost:4000
# VITE_FIREBASE_CONFIG should be a JSON string with your firebase client config
VITE_FIREBASE_CONFIG='{"apiKey":"...","authDomain":"...","projectId":"...","storageBucket":"..."}'
```

Run

```bash
# start server (in one terminal)
npm --prefix server run dev

# start frontend (in another terminal)
npm run dev
```

Testing notifications & mock payments

- There's a helper script at `server/scripts/verify_notifications.js` which simulates a payment and posts a complaint to trigger email notifications. Configure `server/.env` with `ADMIN_EMAIL` and `SENDGRID_API_KEY` then run:

```bash
node server/scripts/verify_notifications.js
```

If you prefer not to use Firebase, the project includes local mock flows for payments and demo data stored in `localStorage` on the frontend.

If you run into Vite import-analysis errors for optional deps (like `socket.io-client`), install them in the frontend:

```bash
npm install socket.io-client
```

That's it — open `http://localhost:5173` (Vite) and `http://localhost:4000` for API.
# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/79a19bbb-e041-4c25-a099-422d662156fb

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/79a19bbb-e041-4c25-a099-422d662156fb) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/79a19bbb-e041-4c25-a099-422d662156fb) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
