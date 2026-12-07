import mongoose from 'mongoose';

const replySchema = new mongoose.Schema(
  {
    body: { type: String, required: true, trim: true, maxlength: 4000 },
    sentAt: { type: Date, default: Date.now },
    resendEmailId: { type: String, default: '' },
    sentBy: { type: String, default: '' },
  },
  { _id: true }
);

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    subject: { type: String, default: '', trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    status: { type: String, enum: ['unread', 'read', 'archived'], default: 'unread' },
    // 'form' = website contact form, 'email' = inbound mail received by Resend.
    source: { type: String, enum: ['form', 'email'], default: 'form' },
    resendEmailId: { type: String, default: '' },
    messageId: { type: String, default: '' },
    replies: { type: [replySchema], default: [] },
    ipHash: { type: String, default: '' }, // hashed, not raw IP
  },
  { timestamps: true }
);

contactMessageSchema.index({ status: 1, createdAt: -1 });
contactMessageSchema.index(
  { resendEmailId: 1 },
  { partialFilterExpression: { resendEmailId: { $gt: '' } } }
);
export const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);
