import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: true, trim: true, maxlength: 160 },
    degree: { type: String, default: '', trim: true, maxlength: 160 },
    field: { type: String, default: '', trim: true, maxlength: 160 },
    startDate: { type: String, default: '', trim: true, maxlength: 40 },
    endDate: { type: String, default: '', trim: true, maxlength: 40 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    sortOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: false },
  },
  { timestamps: true }
);

educationSchema.index({ sortOrder: 1, endDate: -1 });
export const Education = mongoose.model('Education', educationSchema);
