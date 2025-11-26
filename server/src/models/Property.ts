import mongoose from "mongoose";

const PropertySchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  description: String,
  location: String,
  price: Number,
  images: [String],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Property", PropertySchema);
