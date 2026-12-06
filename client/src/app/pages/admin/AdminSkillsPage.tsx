import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminList, adminCreate, adminUpdate, adminDelete, type Skill } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';

const empty = { name: '', category: 'Development', description: '', proficiencyLabel: '', sortOrder: 0, isVisible: false };

export function AdminSkillsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'skills'], queryFn: () => adminList<Skill & { _id: string; isVisible: boolean; sortOrder: number }>('skills') });
  const [editing, setEditing] = useState<any | null>(null);
  const save = useMutation({
    mutationFn: (p: any) => p._id ? adminUpdate('skills', p._id, p) : adminCreate('skills', p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'skills'] }); setEditing(null); },
  });
  const del = useMutation({ mutationFn: (id: string) => adminDelete('skills', id), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'skills'] }) });
  const items = (data?.data || []) as any[];
  const input = 'mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink';
  const label = 'text-sm font-medium text-ink';

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="section-kicker">Content</p>
          <h1 className="section-title mt-3">Skills</h1>
          <p className="mt-3 text-sm text-muted">Hidden skills never appear on the public site.</p>
        </div>
        <Button onClick={() => setEditing({ ...empty })}>New skill</Button>
      </div>

      {editing && (
        <div className="mt-8 card p-6 space-y-4">
          <h2 className="font-display text-xl">{editing._id ? 'Edit skill' : 'New skill'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label}>Name</label><input className={input} value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} /></div>
            <div><label className={label}>Category</label><input className={input} value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value })} placeholder="e.g. Development" /></div>
            <div><label className={label}>Proficiency label (optional)</label><input className={input} value={editing.proficiencyLabel || ''} onChange={e => setEditing({ ...editing, proficiencyLabel: e.target.value })} placeholder="e.g. Comfortable" /></div>
            <div><label className={label}>Sort order</label><input className={input} type="number" value={editing.sortOrder ?? 0} onChange={e => setEditing({ ...editing, sortOrder: Number(e.target.value) })} /></div>
          </div>
          <div><label className={label}>Description (optional)</label><input className={input} value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} /></div>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={!!editing.isVisible} onChange={e => setEditing({ ...editing, isVisible: e.target.checked })} /> Visible on public site</label>
          <div className="flex gap-3">
            <Button onClick={() => save.mutate(editing)} disabled={save.isPending || !editing.name}>{save.isPending ? 'Saving…' : 'Save'}</Button>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </div>
      )}

      {isLoading ? <p className="mt-8 text-muted">Loading…</p> : (
        <div className="mt-8 space-y-3">
          {items.map((s: any) => (
            <div key={s._id} className="card flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-medium text-ink">{s.name} <span className="ml-2 text-xs text-muted">{s.category}</span></p>
                <p className="mt-1 text-xs text-muted">{s.isVisible ? 'Visible' : 'Hidden'}{s.proficiencyLabel ? ` · ${s.proficiencyLabel}` : ''}</p>
              </div>
              <div className="flex gap-3 text-sm">
                <button className="text-accent hover:underline" onClick={() => setEditing({ ...s })}>Edit</button>
                <button className="text-[#ff9a8c] hover:underline" onClick={() => { if (confirm(`Delete "${s.name}"?`)) del.mutate(s._id); }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
