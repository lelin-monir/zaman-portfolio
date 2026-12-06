import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../../../lib/api';

export function AdminDashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['admin-dashboard'], queryFn: getDashboard });
  const counts = data?.data.counts || {};
  const recentMessages = data?.data.recentMessages || [];
  const cards = [
    ['Published projects', counts.publishedProjects ?? 0],
    ['Draft projects', counts.draftProjects ?? 0],
    ['Skills', counts.skills ?? 0],
    ['Experience', counts.experience ?? 0],
    ['Education', counts.education ?? 0],
    ['Certificates', counts.certificates ?? 0],
    ['Chat FAQs', counts.chatFaqs ?? 0],
    ['Unread messages', counts.unreadMessages ?? 0],
  ];
  return (
    <div>
      <p className="section-kicker">Overview</p>
      <h1 className="section-title mt-3">Dashboard</h1>
      <p className="mt-4 text-sm text-muted">Manage portfolio content. Draft items stay hidden until published.</p>
      {isLoading ? <p className="mt-8 text-muted">Loading…</p> : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(([label, value]) => (
              <div key={String(label)} className="card p-5">
                <p className="text-sm text-muted">{label}</p>
                <p className="mt-3 font-display text-3xl text-ink">{value as number}</p>
              </div>
            ))}
          </div>

          <section className="mt-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl text-ink">Recent messages</h2>
              <Link to="/admin/messages" className="text-sm font-medium text-accent hover:underline">Open inbox</Link>
            </div>
            {recentMessages.length === 0 ? (
              <div className="mt-4 card p-6 text-sm text-muted">No messages yet.</div>
            ) : (
              <div className="mt-4 space-y-3">
                {recentMessages.map((m) => (
                  <div key={m._id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="text-sm font-medium text-ink">{m.name} <span className="font-normal text-muted">&lt;{m.email}&gt;</span></p>
                      <p className="mt-1 text-xs text-muted">{m.subject || '(no subject)'} · {new Date(m.createdAt).toLocaleString()}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs ${m.status === 'unread' ? 'bg-accent-soft text-accent-ink' : 'bg-surface-2 text-muted'}`}>{m.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
