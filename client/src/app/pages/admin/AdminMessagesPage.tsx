import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminList, adminPatch, adminDelete, type ContactMessage } from '../../../lib/api';

export function AdminMessagesPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'messages'], queryFn: () => adminList<ContactMessage>('messages') });
  const patch = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => adminPatch('messages', id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'messages'] }),
  });
  const del = useMutation({
    mutationFn: (id: string) => adminDelete('messages', id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'messages'] }),
  });
  const items = data?.data || [];
  return (
    <div>
      <p className="section-kicker">Inbox</p>
      <h1 className="section-title mt-3">Messages</h1>
      {isLoading ? <p className="mt-8 text-muted">Loading…</p> : items.length === 0 ? (
        <div className="mt-8 card p-8 text-sm text-muted">No messages yet.</div>
      ) : (
        <div className="mt-8 space-y-4">
          {items.map((m) => (
            <article key={m._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-ink">{m.name} <span className="text-muted font-normal">&lt;{m.email}&gt;</span></p>
                  <p className="mt-1 text-sm text-muted">{m.subject || '(no subject)'} · {new Date(m.createdAt).toLocaleString()}</p>
                </div>
                <span className="rounded-full bg-surface-2 px-3 py-1 text-xs text-muted">{m.status}</span>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">{m.message}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message'}`)}`}
                  className="text-sm font-medium text-accent hover:underline"
                >
                  Reply by email
                </a>
                {m.status === 'unread' && <button className="text-sm text-accent hover:underline" onClick={() => patch.mutate({ id: m._id, status: 'read' })}>Mark read</button>}
                {m.status !== 'archived' && <button className="text-sm text-muted hover:underline" onClick={() => patch.mutate({ id: m._id, status: 'archived' })}>Archive</button>}
                <button className="text-sm text-[#ff9a8c] hover:underline" onClick={() => { if (confirm('Delete this message?')) del.mutate(m._id); }}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
