import { Suspense } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Settings, FolderKanban, Mail, LogOut, Sparkles, Briefcase, GraduationCap, BadgeCheck, MessagesSquare } from 'lucide-react';
import { useAuth } from '../../../lib/auth';
import { RouteFallback } from '../../../components/ui/RouteFallback';

const items = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/skills', label: 'Skills', icon: Sparkles },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/certificates', label: 'Certificates', icon: BadgeCheck },
  { to: '/admin/chat-faqs', label: 'Chat FAQs', icon: MessagesSquare },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-bg text-ink">
      <div className="border-b border-line bg-surface/80 backdrop-blur">
        <div className="container-shell flex h-16 items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">Admin</p>
            <p className="text-xs text-muted">{user?.email}</p>
          </div>
          <button
            onClick={async () => { await logout(); nav('/admin/login'); }}
            className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-muted hover:text-ink"
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </div>
      <div className="container-shell grid gap-8 py-8 lg:grid-cols-[220px_1fr]">
        <aside className="card h-fit p-3">
          <nav className="flex flex-col gap-1" aria-label="Admin">
            {items.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${isActive ? 'bg-accent-soft text-accent-ink' : 'text-muted hover:bg-surface-2 hover:text-ink'}`
                }
              >
                <Icon size={16} /> {label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="min-w-0">
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
