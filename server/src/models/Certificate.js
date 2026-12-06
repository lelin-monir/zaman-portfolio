import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    issuer: { type: String, default: '', trim: true, maxlength: 160 },
    issueDate: { type: String, default: '', trim: true, maxlength: 40 },
    credentialUrl: { type: String, default: '', trim: true, maxlength: 500 },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      alt: { type: String, default: '' },
    },
    sortOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: false },
  },
  { timestamps: true }
);

certificateSchema.index({ sortOrder: 1, issueDate: -1 });
export const Certificate = mongoose.model('Certificate', certificateSchema);
