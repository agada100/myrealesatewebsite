import express from "express";
import { firestore } from "../firebase";
import verifyFirebase from "../middleware/verifyFirebase";

const router = express.Router();
const collection = firestore.collection('documents');

router.post('/', verifyFirebase, async (req: any, res) => {
  try {
    const ref = await collection.add({ ...req.body, uploadedAt: new Date() });
    const doc = await ref.get();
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
    const docs: any[] = [];
    snap.forEach(d => docs.push({ id: d.id, ...d.data() }));
    res.json(docs);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: 'server_error' });
  }
});

export default router;
