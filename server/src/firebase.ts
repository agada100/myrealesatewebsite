import admin from "firebase-admin";
import { FIREBASE_SERVICE_ACCOUNT, FIREBASE_STORAGE_BUCKET } from "./config";
import fs from "fs";

// Initialize Firebase Admin SDK. If GOOGLE_APPLICATION_CREDENTIALS env is set, admin SDK will use it.
// Alternatively, if FIREBASE_SERVICE_ACCOUNT is provided with the JSON content, write a temp file and load it.
if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  admin.initializeApp({
    storageBucket: FIREBASE_STORAGE_BUCKET || undefined,
  });
} else if (FIREBASE_SERVICE_ACCOUNT) {
  // FIREBASE_SERVICE_ACCOUNT should be the path to a service-account JSON or the JSON string itself.
  try {
    let keyPath = FIREBASE_SERVICE_ACCOUNT;
    // if looks like JSON content, write to temp file
    if (FIREBASE_SERVICE_ACCOUNT.trim().startsWith('{')) {
      const tmp = `./firebase-service-account-${Date.now()}.json`;
      fs.writeFileSync(tmp, FIREBASE_SERVICE_ACCOUNT, { encoding: 'utf8' });
      keyPath = tmp;
    }
    const serviceAccount = require(keyPath);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: FIREBASE_STORAGE_BUCKET || undefined,
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to initialize firebase-admin with provided service account', err);
    throw err;
  }
} else {
  // fallback to default app (will fail if not configured)
  try {
    admin.initializeApp({
      storageBucket: FIREBASE_STORAGE_BUCKET || undefined,
    });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('firebase-admin initializeApp failed — ensure GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT is set');
  }
}

export const firestore = admin.firestore();
export const storageBucket = admin.storage().bucket();
export default admin;
