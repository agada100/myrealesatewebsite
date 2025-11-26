import express from "express";
import { firestore } from "../firebase";
import verifyFirebase from "../middleware/verifyFirebase";

const router = express.Router();
const collection = firestore.collection('messages');

router.post('/', verifyFirebase, async (req: any, res) => {
  try {
    const ref = await collection.add({ ...req.body, createdAt: new Date() });
    const doc = await ref.get();
    res.json({ id: ref.id, ...doc.data() });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: 'server_error' });
  }
});

router.get('/conversation/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const snap = await collection.where('conversationId', '==', id).limit(500).get();
    const msgs: any[] = [];
    snap.forEach(d => msgs.push({ id: d.id, ...d.data() }));
    res.json(msgs);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: 'server_error' });
  }
});

export default router;
