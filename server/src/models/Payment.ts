import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema({
  propertyId: { type: String },
  payerName: String,
  reference: String,
  amount: Number,
  status: { type: String, enum: ["pending", "success", "failed"], default: "pending" },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Payment", PaymentSchema);
