import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminList, adminCreate, adminUpdate, adminDelete, type Education } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';

const empty = { institution: '', degree: '', field: '', startDate: '', endDate: '', description: '', sortOrder: 0, isVisible: false };

export function AdminEducationPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'education'], queryFn: () => adminList<Education & { _id: string }>('education') });
  const [editing, setEditing] = useState<any | null>(null);
  const save = useMutation({
    mutationFn: (p: any) => p._id ? adminUpdate('education', p._id, p) : adminCreate('education', p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'education'] }); setEditing(null); },
  });
  const del = useMutation({ mutationFn: (id: string) => adminDelete('education', id), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'education'] }) });
  const items = (data?.data || []) as any[];
  const input = 'mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink';
  const label = 'text-sm font-medium text-ink';

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="section-kicker">Content</p>
          <h1 className="section-title mt-3">Education</h1>
          <p className="mt-3 text-sm text-muted">Only visible entries appear publicly. Confirm dates and institution names.</p>
        </div>
        <Button onClick={() => setEditing({ ...empty })}>New entry</Button>
      </div>

      {editing && (
        <div className="mt-8 card p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className={label}>Institution</label><input className={input} value={editing.institution} onChange={e => setEditing({ ...editing, institution: e.target.value })} /></div>
            <div><label className={label}>Degree</label><input className={input} value={editing.degree || ''} onChange={e => setEditing({ ...editing, degree: e.target.value })} /></div>
            <div><label className={label}>Field</label><input className={input} value={editing.field || ''} onChange={e => setEditing({ ...editing, field: e.target.value })} /></div>
            <div><label className={label}>Start</label><input className={input} value={editing.startDate || ''} onChange={e => setEditing({ ...editing, startDate: e.target.value })} /></div>
            <div><label className={label}>End</label><input className={input} value={editing.endDate || ''} onChange={e => setEditing({ ...editing, endDate: e.target.value })} /></div>
          </div>
          <div><label className={label}>Description</label><textarea className={input} rows={3} value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} /></div>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={!!editing.isVisible} onChange={e => setEditing({ ...editing, isVisible: e.target.checked })} /> Visible publicly</label>
          <div className="flex gap-3">
            <Button onClick={() => save.mutate(editing)} disabled={save.isPending || !editing.institution}>{save.isPending ? 'Saving…' : 'Save'}</Button>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </div>
      )}

      {isLoading ? <p className="mt-8 text-muted">Loading…</p> : (
        <div className="mt-8 space-y-3">
          {items.map((e: any) => (
            <div key={e._id} className="card flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-medium text-ink">{e.degree || 'Education'} <span className="text-muted font-normal">· {e.institution}</span></p>
                <p className="mt-1 text-xs text-muted">{e.isVisible ? 'Visible' : 'Hidden'}{e.endDate ? ` · ${e.endDate}` : ''}</p>
              </div>
              <div className="flex gap-3 text-sm">
                <button className="text-accent hover:underline" onClick={() => setEditing({ ...e })}>Edit</button>
                <button className="text-[#ff9a8c] hover:underline" onClick={() => { if (confirm('Delete this entry?')) del.mutate(e._id); }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
