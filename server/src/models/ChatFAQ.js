import mongoose from 'mongoose';

const chatFAQSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 300 },
    answer: { type: String, required: true, trim: true, maxlength: 3000 },
    tags: { type: [String], default: [] },
    isPublished: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

chatFAQSchema.index({ isPublished: 1, sortOrder: 1, createdAt: -1 });
export const ChatFAQ = mongoose.model('ChatFAQ', chatFAQSchema);
