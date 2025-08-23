// models/Auction.ts
import mongoose from "mongoose";

const AuctionSchema = new mongoose.Schema({
  contractId: { type: String, required: true, ref: "Contract" },
  participants: [{ userId: String, joinedAt: Date }],
  highestBid: { userId: String, amount: Number, createdAt: Date },
  status: { type: String, default: "open" }, // open, closed
});

export default mongoose.model("Auction", AuctionSchema);
