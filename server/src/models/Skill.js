import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, default: '', trim: true, maxlength: 300 },
    proficiencyLabel: { type: String, default: '', trim: true, maxlength: 40 },
    icon: { type: String, default: '', trim: true, maxlength: 60 },
    sortOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: false },
  },
  { timestamps: true }
);

skillSchema.index({ category: 1, sortOrder: 1, name: 1 });
export const Skill = mongoose.model('Skill', skillSchema);
