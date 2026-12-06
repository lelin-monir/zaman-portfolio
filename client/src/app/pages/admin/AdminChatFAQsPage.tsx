import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminList, adminCreate, adminUpdate, adminDelete } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';

const empty = { question: '', answer: '', tags: '', sortOrder: 0, isPublished: false };

export function AdminChatFAQsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'chat-faqs'], queryFn: () => adminList<any>('chat-faqs') });
  const [editing, setEditing] = useState<any | null>(null);
  const save = useMutation({
    mutationFn: (p: any) => {
      const body = { ...p, tags: typeof p.tags === 'string' ? p.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : p.tags };
      return body._id ? adminUpdate('chat-faqs', body._id, body) : adminCreate('chat-faqs', body);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'chat-faqs'] }); setEditing(null); },
  });
  const del = useMutation({ mutationFn: (id: string) => adminDelete('chat-faqs', id), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'chat-faqs'] }) });
  const items = (data?.data || []) as any[];
  const input = 'mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink';
  const label = 'text-sm font-medium text-ink';

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="section-kicker">Chat</p>
          <h1 className="section-title mt-3">Approved FAQs</h1>
          <p className="mt-3 text-sm text-muted">Published FAQs are given to the assistant as verified answers. Keep them factual and confirm details first.</p>
        </div>
        <Button onClick={() => setEditing({ ...empty })}>New FAQ</Button>
      </div>

      {editing && (
        <div className="mt-8 card p-6 space-y-4">
          <div><label className={label}>Question</label><input className={input} value={editing.question} onChange={e => setEditing({ ...editing, question: e.target.value })} /></div>
          <div><label className={label}>Answer</label><textarea className={input} rows={5} value={editing.answer} onChange={e => setEditing({ ...editing, answer: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label}>Tags (comma separated)</label><input className={input} value={Array.isArray(editing.tags) ? editing.tags.join(', ') : editing.tags || ''} onChange={e => setEditing({ ...editing, tags: e.target.value })} placeholder="e.g. projects, contact" /></div>
            <div><label className={label}>Sort order</label><input className={input} type="number" value={editing.sortOrder ?? 0} onChange={e => setEditing({ ...editing, sortOrder: Number(e.target.value) })} /></div>
          </div>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={!!editing.isPublished} onChange={e => setEditing({ ...editing, isPublished: e.target.checked })} /> Published to the assistant</label>
          <div className="flex gap-3">
            <Button onClick={() => save.mutate(editing)} disabled={save.isPending || !editing.question || !editing.answer}>{save.isPending ? 'Saving…' : 'Save'}</Button>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </div>
      )}

      {isLoading ? <p className="mt-8 text-muted">Loading…</p> : (
        <div className="mt-8 space-y-3">
          {items.length === 0 && <p className="card p-6 text-sm text-muted">No FAQs yet. The assistant will only use published/visible portfolio content.</p>}
          {items.map((f: any) => (
            <div key={f._id} className="card flex flex-wrap items-start justify-between gap-4 p-4">
              <div className="max-w-3xl">
                <p className="font-medium text-ink">{f.question}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{f.answer}</p>
                <p className="mt-1 text-xs text-muted">{f.isPublished ? 'Published' : 'Draft'}{f.tags?.length ? ` · ${f.tags.join(', ')}` : ''}</p>
              </div>
              <div className="flex gap-3 text-sm">
                <button className="text-accent hover:underline" onClick={() => setEditing({ ...f })}>Edit</button>
                <button className="text-[#ff9a8c] hover:underline" onClick={() => { if (confirm('Delete this FAQ?')) del.mutate(f._id); }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
