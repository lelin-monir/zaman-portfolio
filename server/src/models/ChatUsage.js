import mongoose from 'mongoose';

const chatUsageSchema = new mongoose.Schema(
  {
    dateBucket: { type: String, required: true }, // YYYY-MM-DD (UTC)
    sessionHash: { type: String, required: true },
    requestCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

chatUsageSchema.index({ dateBucket: 1, sessionHash: 1 }, { unique: true });
chatUsageSchema.index({ dateBucket: 1 });
chatUsageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });
export const ChatUsage = mongoose.model('ChatUsage', chatUsageSchema);
