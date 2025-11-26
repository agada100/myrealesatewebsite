import sgMail from "@sendgrid/mail";
import Twilio from "twilio";
import { SENDGRID_API_KEY, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM } from "../config";

if (SENDGRID_API_KEY) {
  try {
    sgMail.setApiKey(SENDGRID_API_KEY);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn("SendGrid init failed", e);
  }
}

let twClient: Twilio.Twilio | null = null;
if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
  try {
    twClient = Twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn("Twilio init failed", e);
  }
}

export async function sendEmail(to: string, subject: string, html: string) {
  if (!SENDGRID_API_KEY) return;
  try {
    await sgMail.send({ to, from: to, subject, html });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("sendEmail error", e);
  }
}

export async function sendSMS(to: string, body: string) {
  if (!twClient || !TWILIO_FROM) return;
  try {
    await twClient.messages.create({ to, from: TWILIO_FROM, body });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("sendSMS error", e);
  }
}

export default { sendEmail, sendSMS };
