import express from "express";
import { v4 as uuidv4 } from "uuid";
import { firestore } from "../firebase";
import { BASE_URL, ADMIN_EMAIL } from "../config";
import verifyFirebase from "../middleware/verifyFirebase";
import { sendEmail, sendSMS } from "../utils/notifications";

const router = express.Router();
const collection = firestore.collection("payments");

router.post("/initiate", verifyFirebase, async (req: any, res) => {
  try {
    const { amount = 0, payerName = "Guest", propertyId } = req.body;
    const reference = `mock_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const docRef = await collection.add({ propertyId, payerName, reference, amount, status: "pending", createdAt: new Date() });
    const checkoutUrl = `${BASE_URL}/api/payments/mock-checkout?reference=${encodeURIComponent(reference)}`;
    res.json({ reference, checkoutUrl, id: docRef.id });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: "server_error" });
  }
});

router.get("/mock-checkout", async (req, res) => {
  const { reference } = req.query as any;
  if (!reference) return res.status(400).send("missing reference");
  try {
    const snaps = await collection.where('reference', '==', reference).limit(1).get();
    snaps.forEach(async (d) => {
      await d.ref.update({ status: 'success' });
      try {
        // notify admin about successful mock payment
        if (ADMIN_EMAIL) {
          await sendEmail(ADMIN_EMAIL, 'Payment success', `<p>Payment ${reference} marked as success.</p>`);
        }
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('notify payment error', e);
      }
    });
  } catch (e) {
    // ignore
  }
  return res.send(`<html><body><h1>Payment simulated</h1><p>Reference: ${reference}</p><p>Payment recorded as success.</p></body></html>`);
});

router.post("/webhook", async (req, res) => {
  try {
    const { reference, status } = req.body;
    if (!reference) return res.status(400).json({ error: "missing_reference" });
    const s = status === "success" ? "success" : "failed";
    const snaps = await collection.where('reference', '==', reference).limit(1).get();
    snaps.forEach(async (d) => {
      await d.ref.update({ status: s });
      if (s === 'success') {
        try {
          if (ADMIN_EMAIL) await sendEmail(ADMIN_EMAIL, 'Payment webhook: success', `<p>Reference: ${reference}</p>`);
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error('webhook notify error', e);
        }
      }
    });
    res.json({ ok: true });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: "server_error" });
  }
});

export default router;
