import mongoose from "mongoose";

const TenancySchema = new mongoose.Schema({
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
  landlord: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  startDate: Date,
  endDate: Date,
  rentAmount: Number,
  agreementUrl: String,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Tenancy", TenancySchema);
