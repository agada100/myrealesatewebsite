import express from "express";
import { firestore } from "../firebase";
import verifyFirebase from "../middleware/verifyFirebase";
import requireRole from "../middleware/requireRole";

const router = express.Router();

const collection = firestore.collection("properties");

router.post("/", verifyFirebase, requireRole('agent', 'landlord', 'admin'), async (req: any, res) => {
  try {
    const data = req.body;
    const ref = await collection.add({ ...data, createdAt: new Date() });
    const doc = await ref.get();
    res.json({ id: ref.id, ...doc.data() });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: "server_error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const snap = await collection.limit(100).get();
    const items: any[] = [];
    snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
    res.json(items);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: "server_error" });
  }
});

export default router;
