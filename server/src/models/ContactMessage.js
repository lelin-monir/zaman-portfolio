import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    subject: { type: String, default: '', trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    status: { type: String, enum: ['unread', 'read', 'archived'], default: 'unread' },
    ipHash: { type: String, default: '' }, // hashed, not raw IP
  },
  { timestamps: true }
);

contactMessageSchema.index({ status: 1, createdAt: -1 });
export const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);
