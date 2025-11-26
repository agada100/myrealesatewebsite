import mongoose from "mongoose";

const DocumentSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property" },
  title: String,
  url: String,
  type: String,
  uploadedAt: { type: Date, default: Date.now }
});

export default mongoose.model("Document", DocumentSchema);
