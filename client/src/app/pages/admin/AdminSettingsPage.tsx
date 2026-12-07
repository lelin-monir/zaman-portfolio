import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getAdminSettings, saveAdminSettings, uploadFile } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';

export function AdminSettingsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin-settings'], queryFn: getAdminSettings });
  const [form, setForm] = useState<any>(null);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState<'' | 'image' | 'document'>('');
  const [uploadError, setUploadError] = useState('');

  useEffect(() => { if (data?.data) setForm(data.data); }, [data]);

  const mut = useMutation({
    mutationFn: (body: any) => saveAdminSettings(body),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-settings'] }); setSaved(true); setTimeout(() => setSaved(false), 2000); },
  });

  if (isLoading || !form) return <p className="text-muted">Loading…</p>;

  const set = (path: string, value: any) => {
    setForm((prev: any) => {
      const next = structuredClone(prev);
      const parts = path.split('.');
      let cur = next;
      for (let i = 0; i < parts.length - 1; i++) { cur[parts[i]] = cur[parts[i]] ?? {}; cur = cur[parts[i]]; }
      cur[parts[parts.length - 1]] = value;
      return next;
    });
  };

  const input = 'mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink';
  const label = 'text-sm font-medium text-ink';

  async function onUploadImage(kind: 'profile' | 'og' | 'logo' | 'favicon', file?: File) {
    if (!file) return;
    setUploadError('');
    setUploading('image');
    try {
      const alt = kind === 'profile' || kind === 'logo' || kind === 'favicon'
        ? form.ownerName || ''
        : form.seoDefaults?.title || '';
      const res = await uploadFile('image', file, { folder: 'site', alt });
      const media = { url: res.data.url, publicId: res.data.publicId, alt };
      if (kind === 'profile') set('profileImage', media);
      else if (kind === 'logo') set('logo', media);
      else if (kind === 'favicon') set('favicon', media);
      else set('seoDefaults.ogImage', media);
    } catch (e: any) {
      setUploadError(e?.message || 'Upload failed. Check CLOUDINARY_* configuration.');
    } finally {
      setUploading('');
    }
  }

  async function onUploadResume(file?: File) {
    if (!file) return;
    setUploadError('');
    setUploading('document');
    try {
      const res = await uploadFile('document', file, { folder: 'resume', alt: `${form.ownerName || 'Owner'} resume` });
      set('resume', { url: res.data.url, publicId: res.data.publicId, fileName: res.data.fileName || file.name });
    } catch (e: any) {
      setUploadError(e?.message || 'Upload failed. Check CLOUDINARY_* configuration.');
    } finally {
      setUploading('');
    }
  }

  return (
    <div>
      <p className="section-kicker">Site</p>
      <h1 className="section-title mt-3">Settings</h1>
      <p className="mt-4 text-sm text-muted">These values control the public site. Initial defaults come from <code>.env</code>; changes here are saved in the database.</p>

      <div className="mt-8 space-y-8 max-w-3xl">
        <section className="card p-6 space-y-4">
          <h2 className="font-display text-xl">Identity</h2>
          <div><label className={label}>Owner name</label><input className={input} value={form.ownerName || ''} onChange={e => set('ownerName', e.target.value)} /></div>
          <div><label className={label}>Site name</label><input className={input} value={form.siteName || ''} onChange={e => set('siteName', e.target.value)} /></div>
          <div><label className={label}>Headline</label><input className={input} value={form.headline || ''} onChange={e => set('headline', e.target.value)} /></div>
          <div><label className={label}>Short intro</label><textarea className={input} rows={3} value={form.shortIntro || ''} onChange={e => set('shortIntro', e.target.value)} /></div>
          <div><label className={label}>About summary</label><textarea className={input} rows={5} value={form.aboutSummary || ''} onChange={e => set('aboutSummary', e.target.value)} /></div>
          <div><label className={label}>Footer text</label><input className={input} value={form.footerText || ''} onChange={e => set('footerText', e.target.value)} placeholder="Optional custom footer line" /></div>
        </section>

        <section className="card p-6 space-y-4">
          <h2 className="font-display text-xl">Media</h2>
          <p className="text-sm text-muted">Uploads go to Cloudinary from the server. Requires <code>CLOUDINARY_*</code> in <code>server/.env</code>.</p>
          {uploadError && <p className="text-sm text-[#ff9a8c]">{uploadError}</p>}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className={label}>Profile image</label>
              <input type="file" accept="image/*" disabled={uploading === 'image'} className="mt-2 block w-full text-sm text-muted" onChange={e => onUploadImage('profile', e.target.files?.[0])} />
              <input
                type="url"
                className={input}
                placeholder="…or paste an image URL (https://)"
                aria-label="Profile image URL"
                value={form.profileImage?.url || ''}
                onChange={e => {
                  const url = e.target.value.trim();
                  set('profileImage', url ? { url, publicId: '', alt: form.profileImage?.alt || form.ownerName || '' } : { url: '', publicId: '', alt: '' });
                }}
              />
              {form.profileImage?.url && (
                <div className="mt-3 flex items-center gap-3">
                  <img src={form.profileImage.url} alt="" className="h-24 w-24 rounded-xl object-cover ring-1 ring-line" />
                  <button type="button" className="text-sm text-[#ff9a8c] hover:underline" onClick={() => set('profileImage', { url: '', publicId: '', alt: '' })}>Remove</button>
                </div>
              )}
            </div>
            <div>
              <label className={label}>Résumé / CV (PDF)</label>
              <input type="file" accept="application/pdf" disabled={uploading === 'document'} className="mt-2 block w-full text-sm text-muted" onChange={e => onUploadResume(e.target.files?.[0])} />
              {form.resume?.url && (
                <div className="mt-3 flex items-center gap-3">
                  <a href={form.resume.url} target="_blank" rel="noreferrer" className="text-sm text-accent hover:underline">{form.resume.fileName || 'Current CV'}</a>
                  <button type="button" className="text-sm text-[#ff9a8c] hover:underline" onClick={() => set('resume', { url: '', publicId: '', fileName: '' })}>Remove</button>
                </div>
              )}
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className={label}>Logo (PNG/SVG/WebP)</label>
              <input type="file" accept="image/*" disabled={uploading === 'image'} className="mt-2 block w-full text-sm text-muted" onChange={e => onUploadImage('logo', e.target.files?.[0])} />
              {form.logo?.url && (
                <div className="mt-3 flex items-center gap-3">
                  <img src={form.logo.url} alt="" className="h-12 w-auto max-w-[160px] rounded-lg object-contain ring-1 ring-line" />
                  <button type="button" className="text-sm text-[#ff9a8c] hover:underline" onClick={() => set('logo', { url: '', publicId: '', alt: '' })}>Remove</button>
                </div>
              )}
            </div>
            <div>
              <label className={label}>Favicon</label>
              <input type="file" accept="image/*" disabled={uploading === 'image'} className="mt-2 block w-full text-sm text-muted" onChange={e => onUploadImage('favicon', e.target.files?.[0])} />
              {form.favicon?.url && (
                <div className="mt-3 flex items-center gap-3">
                  <img src={form.favicon.url} alt="" className="h-10 w-10 rounded-lg object-contain ring-1 ring-line" />
                  <button type="button" className="text-sm text-[#ff9a8c] hover:underline" onClick={() => set('favicon', { url: '', publicId: '', alt: '' })}>Remove</button>
                </div>
              )}
            </div>
          </div>
          {uploading && <p className="text-sm text-muted">Uploading…</p>}
        </section>

        <section className="card p-6 space-y-4">
          <h2 className="font-display text-xl">Contact &amp; social</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label}>Public email</label><input className={input} value={form.contact?.email || ''} onChange={e => set('contact.email', e.target.value)} /></div>
            <div><label className={label}>Phone</label><input className={input} value={form.contact?.phone || ''} onChange={e => set('contact.phone', e.target.value)} /></div>
            <div><label className={label}>Location</label><input className={input} value={form.contact?.location || ''} onChange={e => set('contact.location', e.target.value)} /></div>
            <label className="flex items-center gap-3 text-sm text-ink pt-8">
              <input type="checkbox" checked={!!form.contact?.showLocation} onChange={e => set('contact.showLocation', e.target.checked)} />
              Show location publicly
            </label>
            <label className="flex items-center gap-3 text-sm text-ink pt-8">
              <input type="checkbox" checked={form.contact?.formEnabled !== false} onChange={e => set('contact.formEnabled', e.target.checked)} />
              Contact form enabled
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label}>GitHub URL</label><input className={input} value={form.socialLinks?.github || ''} onChange={e => set('socialLinks.github', e.target.value)} /></div>
            <div><label className={label}>LinkedIn URL</label><input className={input} value={form.socialLinks?.linkedin || ''} onChange={e => set('socialLinks.linkedin', e.target.value)} /></div>
            <div><label className={label}>Facebook URL</label><input className={input} value={form.socialLinks?.facebook || ''} onChange={e => set('socialLinks.facebook', e.target.value)} /></div>
            <div><label className={label}>X URL</label><input className={input} value={form.socialLinks?.x || ''} onChange={e => set('socialLinks.x', e.target.value)} /></div>
            <div className="sm:col-span-2"><label className={label}>Website URL</label><input className={input} value={form.socialLinks?.website || ''} onChange={e => set('socialLinks.website', e.target.value)} placeholder="https://…" /></div>
          </div>
        </section>

        <section className="card p-6 space-y-4">
          <h2 className="font-display text-xl">SEO defaults</h2>
          <div><label className={label}>Default title</label><input className={input} value={form.seoDefaults?.title || ''} onChange={e => set('seoDefaults.title', e.target.value)} /></div>
          <div><label className={label}>Default description</label><textarea className={input} rows={3} value={form.seoDefaults?.description || ''} onChange={e => set('seoDefaults.description', e.target.value)} /></div>
          <div>
            <label className={label}>Social preview image</label>
            <input type="file" accept="image/*" disabled={uploading === 'image'} className="mt-2 block w-full text-sm text-muted" onChange={e => onUploadImage('og', e.target.files?.[0])} />
            {form.seoDefaults?.ogImage?.url && (
              <div className="mt-3 flex items-center gap-3">
                <img src={form.seoDefaults.ogImage.url} alt="" className="h-20 w-36 rounded-lg object-cover ring-1 ring-line" />
                <button type="button" className="text-sm text-[#ff9a8c] hover:underline" onClick={() => set('seoDefaults.ogImage', { url: '', publicId: '', alt: '' })}>Remove</button>
              </div>
            )}
          </div>
        </section>

        <section className="card p-6 space-y-4">
          <h2 className="font-display text-xl">Chat assistant</h2>
          <p className="text-sm text-muted">The assistant answers only from published/visible content and approved FAQs. It never invents details.</p>
          <label className="flex items-center gap-3 text-sm text-ink">
            <input type="checkbox" checked={!!form.chatbotSettings?.enabled} onChange={e => set('chatbotSettings.enabled', e.target.checked)} />
            Enable chat widget on the public site
          </label>
          <div><label className={label}>Greeting</label><textarea className={input} rows={2} value={form.chatbotSettings?.greeting || ''} onChange={e => set('chatbotSettings.greeting', e.target.value)} /></div>
          <div><label className={label}>Fallback message</label><textarea className={input} rows={2} value={form.chatbotSettings?.fallbackMessage || ''} onChange={e => set('chatbotSettings.fallbackMessage', e.target.value)} /></div>
          <div><label className={label}>Daily limit per visitor</label><input className={input} type="number" min={1} max={200} value={form.chatbotSettings?.dailyLimit ?? 30} onChange={e => set('chatbotSettings.dailyLimit', Number(e.target.value))} /></div>
        </section>

        <div className="flex items-center gap-4">
          <Button onClick={() => mut.mutate(form)} disabled={mut.isPending}>{mut.isPending ? 'Saving…' : 'Save settings'}</Button>
          {saved && <span className="text-sm text-accent-deep">Saved.</span>}
          {mut.isError && <span className="text-sm text-[#ff9a8c]">Save failed.</span>}
        </div>
      </div>
    </div>
  );
}
