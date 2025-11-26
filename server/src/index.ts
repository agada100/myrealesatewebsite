import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import http from "http";
import { PORT, MONGO_URI } from "./config";
import { firestore } from "./firebase";
import { initSocket } from "./socket";
import authRoutes from "./routes/auth";
import propertiesRoutes from "./routes/properties";
import uploadsRoutes from "./routes/uploads";
import paymentsRoutes from "./routes/payments";
import tenanciesRoutes from "./routes/tenancies";
import complaintsRoutes from "./routes/complaints";
import messagesRoutes from "./routes/messages";
import documentsRoutes from "./routes/documents";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/properties", propertiesRoutes);
app.use("/api/uploads", uploadsRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/tenancies", tenanciesRoutes);
app.use("/api/complaints", complaintsRoutes);
app.use("/api/messages", messagesRoutes);
app.use("/api/documents", documentsRoutes);

app.get("/api/health", (req, res) => res.json({ ok: true }));

async function start() {
  try {
    // If MONGO_URI provided, attempt MongoDB connection (optional fallback)
    if (MONGO_URI) {
      try {
        await mongoose.connect(MONGO_URI);
        console.info("Connected to MongoDB (optional)");
      } catch (e) {
        console.info("Skipping MongoDB connection or failed to connect; using Firestore instead");
      }
    }

    // Ensure Firestore is available
    try {
      await firestore.listCollections();
      console.info("Firestore ready");
    } catch (e) {
      console.warn("Firestore not initialized — ensure service account or GOOGLE_APPLICATION_CREDENTIALS is set.");
    }

    const server = http.createServer(app);
    initSocket(server);
    server.listen(PORT, () => console.info(`Server listening on http://localhost:${PORT}`));
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Failed to start server", err);
    process.exit(1);
  }
}

start();
