import dotenv from "dotenv";
dotenv.config();

export const PORT = process.env.PORT || 4000;
export const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/aughomes";
export const JWT_SECRET = process.env.JWT_SECRET || "change_me";
export const AWS_REGION = process.env.AWS_REGION || "us-east-1";
export const S3_BUCKET = process.env.S3_BUCKET || "aughomes-uploads";
export const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET || "sk_test_xxx";
export const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

// Firebase related
export const FIREBASE_SERVICE_ACCOUNT = process.env.FIREBASE_SERVICE_ACCOUNT || process.env.GOOGLE_APPLICATION_CREDENTIALS || "";
export const FIREBASE_STORAGE_BUCKET = process.env.FIREBASE_STORAGE_BUCKET || "";
export const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || "";
export const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || "";
export const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || "";
export const TWILIO_FROM = process.env.TWILIO_FROM || "";
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "";
