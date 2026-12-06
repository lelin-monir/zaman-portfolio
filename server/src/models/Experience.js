import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 140 },
    role: { type: String, required: true, trim: true, maxlength: 140 },
    employmentType: { type: String, default: '', trim: true, maxlength: 60 },
    location: { type: String, default: '', trim: true, maxlength: 120 },
    startDate: { type: String, default: '', trim: true, maxlength: 40 }, // flexible (e.g. "2024", "2024-06") until confirmed
    endDate: { type: String, default: '', trim: true, maxlength: 40 },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, default: '', trim: true, maxlength: 4000 },
    achievements: { type: [String], default: [] },
    sortOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: false },
  },
  { timestamps: true }
);

experienceSchema.index({ isCurrent: -1, sortOrder: 1, startDate: -1 });
export const Experience = mongoose.model('Experience', experienceSchema);
