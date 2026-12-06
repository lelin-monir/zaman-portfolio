import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminList, adminCreate, adminUpdate, adminDelete } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';

const empty = { title: '', issuer: '', issueDate: '', credentialUrl: '', sortOrder: 0, isVisible: false };

export function AdminCertificatesPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'certificates'], queryFn: () => adminList<any>('certificates') });
  const [editing, setEditing] = useState<any | null>(null);
  const save = useMutation({
    mutationFn: (p: any) => p._id ? adminUpdate('certificates', p._id, p) : adminCreate('certificates', p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'certificates'] }); setEditing(null); },
  });
  const del = useMutation({ mutationFn: (id: string) => adminDelete('certificates', id), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'certificates'] }) });
  const items = (data?.data || []) as any[];
  const input = 'mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink';
  const label = 'text-sm font-medium text-ink';

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="section-kicker">Content</p>
          <h1 className="section-title mt-3">Certificates</h1>
          <p className="mt-3 text-sm text-muted">Only visible entries appear publicly. Add credential links only when verified.</p>
        </div>
        <Button onClick={() => setEditing({ ...empty })}>New certificate</Button>
      </div>

      {editing && (
        <div className="mt-8 card p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label}>Title</label><input className={input} value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} /></div>
            <div><label className={label}>Issuer</label><input className={input} value={editing.issuer || ''} onChange={e => setEditing({ ...editing, issuer: e.target.value })} /></div>
            <div><label className={label}>Issue date</label><input className={input} value={editing.issueDate || ''} onChange={e => setEditing({ ...editing, issueDate: e.target.value })} placeholder="e.g. 2024-06" /></div>
            <div><label className={label}>Credential URL</label><input className={input} value={editing.credentialUrl || ''} onChange={e => setEditing({ ...editing, credentialUrl: e.target.value })} /></div>
          </div>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={!!editing.isVisible} onChange={e => setEditing({ ...editing, isVisible: e.target.checked })} /> Visible publicly</label>
          <div className="flex gap-3">
            <Button onClick={() => save.mutate(editing)} disabled={save.isPending || !editing.title}>{save.isPending ? 'Saving…' : 'Save'}</Button>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </div>
      )}

      {isLoading ? <p className="mt-8 text-muted">Loading…</p> : (
        <div className="mt-8 space-y-3">
          {items.map((c: any) => (
            <div key={c._id} className="card flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-medium text-ink">{c.title} <span className="text-muted font-normal">{c.issuer ? `· ${c.issuer}` : ''}</span></p>
                <p className="mt-1 text-xs text-muted">{c.isVisible ? 'Visible' : 'Hidden'}{c.issueDate ? ` · ${c.issueDate}` : ''}</p>
              </div>
              <div className="flex gap-3 text-sm">
                <button className="text-accent hover:underline" onClick={() => setEditing({ ...c })}>Edit</button>
                <button className="text-[#ff9a8c] hover:underline" onClick={() => { if (confirm('Delete this certificate?')) del.mutate(c._id); }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
