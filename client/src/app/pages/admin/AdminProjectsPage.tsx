import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminList, adminCreate, adminUpdate, adminDelete, uploadFile, type Project } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';
import { ExternalLink, ImagePlus, X } from 'lucide-react';

const empty = {
  title: '',
  slug: '',
  shortDescription: '',
  description: '',
  problem: '',
  role: '',
  features: [] as string[],
  category: '',
  technologies: [] as string[],
  gallery: [] as { url: string; publicId: string; alt: string }[],
  liveUrl: '',
  sourceUrl: '',
  featured: false,
  status: 'draft' as const,
  sortOrder: 0,
  seo: { title: '', description: '' },
};

export function AdminProjectsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'projects'], queryFn: () => adminList<Project>('projects') });
  const [editing, setEditing] = useState<any | null>(null);
  const [techInput, setTechInput] = useState('');
  const [featuresInput, setFeaturesInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [mediaNote, setMediaNote] = useState('');

  const save = useMutation({
    mutationFn: (p: any) => p._id ? adminUpdate<Project>('projects', p._id, p) : adminCreate<Project>('projects', p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'projects'] }); setEditing(null); },
  });
  const del = useMutation({
    mutationFn: (id: string) => adminDelete('projects', id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'projects'] }),
  });

  const items = data?.data || [];
  const input = 'mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink';
  const label = 'text-sm font-medium text-ink';

  const startNew = () => {
    setEditing({ ...empty });
    setTechInput('');
    setFeaturesInput('');
    setUploadError('');
    setMediaNote('');
  };
  const startEdit = (p: any) => {
    setEditing({ ...empty, ...p, seo: { title: '', description: '', ...(p.seo || {}) } });
    setTechInput((p.technologies || []).join(', '));
    setFeaturesInput((p.features || []).join('\n'));
    setUploadError('');
    setMediaNote('');
  };

  // Images are stored on the project as soon as they change, so an upload is
  // never lost by leaving the form without clicking Save. A new project has no
  // id yet; its images are kept when it is first saved.
  async function persistMedia(patch: { coverImage?: any; gallery?: any[] }) {
    setEditing((prev: any) => ({ ...prev, ...patch }));
    if (!editing?._id) {
      setMediaNote('Click Save to keep this image with the new project.');
      return;
    }
    try {
      await adminUpdate<Project>('projects', editing._id, patch);
      qc.invalidateQueries({ queryKey: ['admin', 'projects'] });
      setMediaNote('Image saved.');
    } catch (e: any) {
      setUploadError(e?.message || 'The image uploaded but could not be saved to the project. Click Save to try again.');
    }
  }

  async function onCover(file?: File) {
    if (!file || !editing) return;
    setUploadError('');
    setMediaNote('');
    setUploading(true);
    try {
      const res = await uploadFile('image', file, { folder: 'projects', alt: editing.title || '' });
      await persistMedia({ coverImage: { url: res.data.url, publicId: res.data.publicId, alt: editing.title || '' } });
    } catch (e: any) {
      setUploadError(e?.message || 'Upload failed. Check CLOUDINARY_* configuration.');
    } finally {
      setUploading(false);
    }
  }

  async function onGallery(files: FileList | null) {
    if (!files || files.length === 0 || !editing) return;
    setUploadError('');
    setMediaNote('');
    setGalleryUploading(true);
    try {
      const uploaded: { url: string; publicId: string; alt: string }[] = [];
      for (const file of Array.from(files)) {
        const res = await uploadFile('image', file, { folder: 'projects/gallery', alt: editing.title || '' });
        uploaded.push({ url: res.data.url, publicId: res.data.publicId, alt: editing.title || '' });
      }
      await persistMedia({ gallery: [...(editing.gallery || []), ...uploaded] });
    } catch (e: any) {
      setUploadError(e?.message || 'Gallery upload failed. Check CLOUDINARY_* configuration.');
    } finally {
      setGalleryUploading(false);
    }
  }

  const removeGalleryItem = (url: string) => {
    setMediaNote('');
    void persistMedia({ gallery: (editing.gallery || []).filter((m: any) => m.url !== url) });
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="section-kicker">Content</p>
          <h1 className="section-title mt-3">Projects</h1>
          <p className="mt-3 text-sm text-muted">Draft projects are never shown publicly. Publish only after confirming details.</p>
        </div>
        <Button onClick={startNew}>New project</Button>
      </div>

      {editing && (
        <div className="mt-8 card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl">{editing._id ? 'Edit project' : 'New project'}</h2>
            {editing._id && editing.status === 'published' && editing.slug && (
              <a
                href={`/projects/${editing.slug}`}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
              >
                View public page <ExternalLink size={14} />
              </a>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label}>Title</label><input className={input} value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} /></div>
            <div><label className={label}>Slug</label><input className={input} value={editing.slug || ''} onChange={e => setEditing({ ...editing, slug: e.target.value })} placeholder="auto from title" /></div>
            <div><label className={label}>Category</label><input className={input} value={editing.category || ''} onChange={e => setEditing({ ...editing, category: e.target.value })} /></div>
            <div><label className={label}>Status</label>
              <select className={input} value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>
          <div><label className={label}>Short description</label><textarea className={input} rows={2} value={editing.shortDescription || ''} onChange={e => setEditing({ ...editing, shortDescription: e.target.value })} /></div>
          <div><label className={label}>Problem / goal</label><textarea className={input} rows={3} value={editing.problem || ''} onChange={e => setEditing({ ...editing, problem: e.target.value })} /></div>
          <div><label className={label}>My role</label><textarea className={input} rows={2} value={editing.role || ''} onChange={e => setEditing({ ...editing, role: e.target.value })} /></div>
          <div><label className={label}>Description / overview</label><textarea className={input} rows={6} value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} /></div>
          <div>
            <label className={label}>Features (one per line)</label>
            <textarea
              className={input}
              rows={4}
              value={featuresInput}
              onChange={e => {
                setFeaturesInput(e.target.value);
                setEditing({ ...editing, features: e.target.value.split('\n').map((s: string) => s.trim()).filter(Boolean) });
              }}
            />
          </div>
          <div><label className={label}>Technologies (comma separated)</label><input className={input} value={techInput} onChange={e => { setTechInput(e.target.value); setEditing({ ...editing, technologies: e.target.value.split(',').map((s:string)=>s.trim()).filter(Boolean) }); }} /></div>

          <div>
            <label className={label}>Cover image</label>
            <input type="file" accept="image/*" disabled={uploading} className="mt-2 block w-full text-sm text-muted" onChange={e => onCover(e.target.files?.[0])} />
            {uploading && <p className="mt-1 text-xs text-muted">Uploading…</p>}
            {uploadError && <p className="mt-1 text-xs text-[#ff9a8c]">{uploadError}</p>}
            {mediaNote && !uploadError && <p className="mt-1 text-xs text-accent" role="status">{mediaNote}</p>}
            {editing.coverImage?.url && (
              <div className="relative mt-3 inline-block">
                <img src={editing.coverImage.url} alt="" className="h-28 w-44 rounded-xl object-cover ring-1 ring-line" />
                <button
                  type="button"
                  onClick={() => { setMediaNote(''); void persistMedia({ coverImage: { url: '', publicId: '', alt: '' } }); }}
                  className="absolute -right-2 -top-2 rounded-full bg-surface p-1 text-[#ff9a8c] ring-1 ring-line"
                  aria-label="Remove cover image"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className={label}>Gallery screenshots</label>
            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-line bg-bg px-4 py-3 text-sm text-muted hover:text-ink">
              <ImagePlus size={16} />
              {galleryUploading ? 'Uploading…' : 'Add screenshots'}
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={galleryUploading}
                className="hidden"
                onChange={e => { onGallery(e.target.files); e.currentTarget.value = ''; }}
              />
            </label>
            {editing.gallery?.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {editing.gallery.map((m: any, i: number) => (
                  <div key={`${m.url}-${i}`} className="relative">
                    <img src={m.url} alt={m.alt || ''} className="h-24 w-full rounded-lg object-cover ring-1 ring-line" />
                    <button
                      type="button"
                      onClick={() => removeGalleryItem(m.url)}
                      className="absolute -right-1.5 -top-1.5 rounded-full bg-surface p-1 text-[#ff9a8c] ring-1 ring-line"
                      aria-label="Remove screenshot"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label}>Live URL</label><input className={input} value={editing.liveUrl || ''} onChange={e => setEditing({ ...editing, liveUrl: e.target.value })} /></div>
            <div><label className={label}>Source URL</label><input className={input} value={editing.sourceUrl || ''} onChange={e => setEditing({ ...editing, sourceUrl: e.target.value })} /></div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label}>SEO title (optional)</label><input className={input} value={editing.seo?.title || ''} onChange={e => setEditing({ ...editing, seo: { ...editing.seo, title: e.target.value } })} /></div>
            <div><label className={label}>SEO description (optional)</label><input className={input} value={editing.seo?.description || ''} onChange={e => setEditing({ ...editing, seo: { ...editing.seo, description: e.target.value } })} /></div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={!!editing.featured} onChange={e => setEditing({ ...editing, featured: e.target.checked })} /> Featured</label>
            <label className="flex items-center gap-3 text-sm">
              <span>Sort order</span>
              <input type="number" className="w-24 rounded-lg border border-line bg-bg px-2 py-1 text-sm" value={editing.sortOrder ?? 0} onChange={e => setEditing({ ...editing, sortOrder: Number(e.target.value) })} />
            </label>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => save.mutate(editing)} disabled={save.isPending || !editing.title}>{save.isPending ? 'Saving…' : 'Save'}</Button>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
          {save.isError && <p className="text-sm text-[#ff9a8c]">Save failed. Check required fields / unique slug.</p>}
        </div>
      )}

      {isLoading ? <p className="mt-8 text-muted">Loading…</p> : (
        <div className="mt-8 space-y-3">
          {items.map((p: any) => (
            <div key={p._id} className="card flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-4">
                {p.coverImage?.url ? (
                  <img src={p.coverImage.url} alt="" className="h-14 w-20 rounded-lg object-cover ring-1 ring-line" />
                ) : (
                  <div className="grid h-14 w-20 place-items-center rounded-lg bg-surface-2 text-xs text-muted">No cover</div>
                )}
                <div>
                  <p className="font-medium text-ink">{p.title} <span className="ml-2 rounded-full bg-surface-2 px-2.5 py-1 text-xs text-muted">{p.status}</span>{p.featured && <span className="ml-2 text-xs text-accent">featured</span>}</p>
                  <p className="mt-1 text-sm text-muted">{p.category || 'Uncategorized'} · /{p.slug}</p>
                </div>
              </div>
              <div className="flex gap-3 text-sm">
                <button className="text-accent hover:underline" onClick={() => startEdit(p)}>Edit</button>
                <button className="text-[#ff9a8c] hover:underline" onClick={() => { if (confirm(`Delete "${p.title}"?`)) del.mutate(p._id); }}>Delete</button>
              </div>
            </div>
          ))}
          {items.length === 0 && <div className="card p-8 text-sm text-muted">No projects yet. Create one or seed draft content.</div>}
        </div>
      )}
    </div>
  );
}
