import express from "express";
import { firestore } from "../firebase";
import verifyFirebase from "../middleware/verifyFirebase";
import { sendEmail } from "../utils/notifications";
import { ADMIN_EMAIL } from "../config";

const router = express.Router();
const collection = firestore.collection('complaints');

router.post('/', verifyFirebase, async (req: any, res) => {
  try {
    const ref = await collection.add({ ...req.body, createdAt: new Date() });
    const doc = await ref.get();
    try {
      if (ADMIN_EMAIL) await sendEmail(ADMIN_EMAIL, 'New complaint filed', `<p>${JSON.stringify(doc.data())}</p>`);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('complaint notify error', e);
    }
    res.json({ id: ref.id, ...doc.data() });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: 'server_error' });
  }
});

router.get('/', async (req, res) => {
  try {
    const snap = await collection.limit(200).get();
    const items: any[] = [];
    snap.forEach(d => items.push({ id: d.id, ...d.data() }));
    res.json(items);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: 'server_error' });
  }
});

export default router;
