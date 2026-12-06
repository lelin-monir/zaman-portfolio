import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
    alt: { type: String, default: '' },
    width: Number,
    height: Number,
    format: String,
    resourceType: String,
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    shortDescription: { type: String, default: '', trim: true, maxlength: 280 },
    description: { type: String, default: '', trim: true, maxlength: 12000 },
    problem: { type: String, default: '', trim: true, maxlength: 4000 },
    role: { type: String, default: '', trim: true, maxlength: 800 },
    features: { type: [String], default: [] },
    category: { type: String, default: '', trim: true, maxlength: 60 },
    technologies: { type: [String], default: [] },
    coverImage: { type: mediaSchema, default: () => ({}) },
    gallery: { type: [mediaSchema], default: [] },
    liveUrl: { type: String, default: '', trim: true, maxlength: 500 },
    sourceUrl: { type: String, default: '', trim: true, maxlength: 500 },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    sortOrder: { type: Number, default: 0 },
    publishedAt: { type: Date },
    seo: {
      title: { type: String, default: '', trim: true, maxlength: 140 },
      description: { type: String, default: '', trim: true, maxlength: 300 },
    },
  },
  { timestamps: true }
);

projectSchema.index({ status: 1, featured: -1, sortOrder: 1, publishedAt: -1 });

export const Project = mongoose.model('Project', projectSchema);
