import mongoose from "mongoose";

export type UserRole = "landlord" | "tenant" | "agent" | "admin";

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String },
  role: { type: String, enum: ["landlord", "tenant", "agent", "admin"], default: "tenant" },
  phone: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("User", UserSchema);
