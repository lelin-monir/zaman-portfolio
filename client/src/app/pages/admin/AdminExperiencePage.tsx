import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminList, adminCreate, adminUpdate, adminDelete, type Experience } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';

const empty = { company: '', role: '', employmentType: '', location: '', startDate: '', endDate: '', isCurrent: false, description: '', achievements: [] as string[], sortOrder: 0, isVisible: false };

function linesToArray(value: string) {
  return value.split('\n').map((s) => s.trim()).filter(Boolean);
}

export function AdminExperiencePage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'experience'], queryFn: () => adminList<Experience & { _id: string }>('experience') });
  const [editing, setEditing] = useState<any | null>(null);
  const save = useMutation({
    mutationFn: (p: any) => p._id ? adminUpdate('experience', p._id, p) : adminCreate('experience', p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'experience'] }); setEditing(null); },
  });
  const del = useMutation({ mutationFn: (id: string) => adminDelete('experience', id), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'experience'] }) });
  const items = (data?.data || []) as any[];
  const input = 'mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink';
  const label = 'text-sm font-medium text-ink';

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="section-kicker">Content</p>
          <h1 className="section-title mt-3">Experience</h1>
          <p className="mt-3 text-sm text-muted">Only visible entries appear publicly. Keep dates/claims confirmed.</p>
        </div>
        <Button onClick={() => setEditing({ ...empty })}>New entry</Button>
      </div>

      {editing && (
        <div className="mt-8 card p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label}>Company / Organization</label><input className={input} value={editing.company} onChange={e => setEditing({ ...editing, company: e.target.value })} /></div>
            <div><label className={label}>Role</label><input className={input} value={editing.role} onChange={e => setEditing({ ...editing, role: e.target.value })} /></div>
            <div><label className={label}>Employment type</label><input className={input} value={editing.employmentType || ''} onChange={e => setEditing({ ...editing, employmentType: e.target.value })} placeholder="e.g. Full-time, Trainee" /></div>
            <div><label className={label}>Location</label><input className={input} value={editing.location || ''} onChange={e => setEditing({ ...editing, location: e.target.value })} /></div>
            <div><label className={label}>Start (e.g. 2024 or 2024-06)</label><input className={input} value={editing.startDate || ''} onChange={e => setEditing({ ...editing, startDate: e.target.value })} /></div>
            <div><label className={label}>End (leave empty if current)</label><input className={input} value={editing.endDate || ''} onChange={e => setEditing({ ...editing, endDate: e.target.value })} /></div>
          </div>
          <div><label className={label}>Description</label><textarea className={input} rows={4} value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} /></div>
          <div>
            <label className={label}>Achievements / responsibilities (one per line)</label>
            <textarea
              className={input}
              rows={4}
              value={(editing.achievements || []).join('\n')}
              onChange={e => setEditing({ ...editing, achievements: e.target.value.split('\n') })}
            />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={!!editing.isCurrent} onChange={e => setEditing({ ...editing, isCurrent: e.target.checked })} /> Current role</label>
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={!!editing.isVisible} onChange={e => setEditing({ ...editing, isVisible: e.target.checked })} /> Visible publicly</label>
            <label className="flex items-center gap-3 text-sm">
              <span>Sort order</span>
              <input type="number" className="w-24 rounded-lg border border-line bg-bg px-2 py-1 text-sm" value={editing.sortOrder ?? 0} onChange={e => setEditing({ ...editing, sortOrder: Number(e.target.value) })} />
            </label>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => save.mutate({ ...editing, achievements: (editing.achievements || []).filter(Boolean) })} disabled={save.isPending || !editing.company || !editing.role}>{save.isPending ? 'Saving…' : 'Save'}</Button>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </div>
      )}

      {isLoading ? <p className="mt-8 text-muted">Loading…</p> : (
        <div className="mt-8 space-y-3">
          {items.map((e: any) => (
            <div key={e._id} className="card flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-medium text-ink">{e.role} <span className="text-muted font-normal">· {e.company}</span></p>
                <p className="mt-1 text-xs text-muted">{e.isVisible ? 'Visible' : 'Hidden'} · {e.isCurrent ? 'Current' : (e.endDate || 'Past')}</p>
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
