import express from "express";
import multer from "multer";
import { uploadBufferToFirebase } from "../utils/storageFirebase";
import { v4 as uuidv4 } from "uuid";
import verifyFirebase from "../middleware/verifyFirebase";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/file", verifyFirebase, upload.single("file"), async (req: any, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "no_file" });
    const key = `${Date.now()}-${uuidv4()}-${req.file.originalname}`;
    const url = await uploadBufferToFirebase(req.file.buffer, key, req.file.mimetype);
    res.json({ url, key });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: "upload_failed" });
  }
});

export default router;
