import { asyncHandler } from '../utils/asyncHandler.js';
import { notFound } from '../utils/httpError.js';
import { makeSlug } from '../utils/slugify.js';

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function makeCrudController(Model, { slugFrom, schema, defaultSort = { sortOrder: 1, createdAt: -1 } } = {}) {
  const clean = (body) => {
    const out = { ...body };
    delete out._id;
    delete out.__v;
    delete out.createdAt;
    delete out.updatedAt;
    return out;
  };

  // Throws ZodError (mapped to 400 by errorHandler) on invalid payloads.
  // Unknown keys are stripped by Zod, so whole-document form saves are safe.
  const parse = (body, { partial = false } = {}) => {
    if (!schema) return clean(body);
    const result = (partial ? schema.partial() : schema).safeParse(clean(body));
    if (!result.success) throw result.error;
    return result.data;
  };

  return {
    list: asyncHandler(async (req, res) => {
      const { status, q } = req.query;
      const filter = {};
      if (status) filter.status = status;
      if (q && Model.schema.path('title')) filter.title = { $regex: escapeRegExp(String(q)), $options: 'i' };
      if (q && !Model.schema.path('title') && Model.schema.path('name')) filter.name = { $regex: escapeRegExp(String(q)), $options: 'i' };
      const items = await Model.find(filter).sort(defaultSort).lean();
      res.json({ data: items, meta: { total: items.length } });
    }),

    get: asyncHandler(async (req, res) => {
      const item = await Model.findById(req.params.id).lean();
      if (!item) throw notFound();
      res.json({ data: item });
    }),

    create: asyncHandler(async (req, res) => {
      const body = parse(req.body);
      if (slugFrom && !body.slug && body[slugFrom]) body.slug = makeSlug(body[slugFrom]);
      if (body.status === 'published' && !body.publishedAt) body.publishedAt = new Date();
      const item = await Model.create(body);
      res.status(201).json({ data: item });
    }),

    update: asyncHandler(async (req, res) => {
      const body = parse(req.body, { partial: true });
      if (slugFrom && body[slugFrom] && !body.slug) body.slug = makeSlug(body[slugFrom]);
      if (body.status === 'published' && !body.publishedAt) body.publishedAt = new Date();
      if (body.status === 'draft') body.publishedAt = null;
      const item = await Model.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
      if (!item) throw notFound();
      res.json({ data: item });
    }),

    remove: asyncHandler(async (req, res) => {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) throw notFound();
      res.json({ data: { ok: true } });
    }),
  };
}
