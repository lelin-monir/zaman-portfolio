import { Suspense } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Briefcase,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  MessagesSquare,
  Settings,
  Sparkles,
} from 'lucide-react';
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

function initialsOf(value?: string) {
  if (!value) return 'AD';
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function AdminLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const signOut = async () => {
    await logout();
    nav('/admin/login');
  };

  return (
    <div className="admin-shell min-h-screen bg-bg text-ink lg:flex">
      <aside className="admin-rail hidden w-[250px] shrink-0 flex-col lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="border-b border-line p-5">
          <Link to="/admin" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-accent bg-accent/10 text-xs font-extrabold text-accent-deep">
              {initialsOf(user?.name)}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-extrabold leading-tight">Admin panel</span>
              <span className="block truncate text-[11px] text-muted">{user?.email}</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `admin-nav-link${isActive ? ' is-active' : ''}`}
            >
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-line p-3">
          <Link to="/" className="admin-nav-link">
            <ExternalLink size={16} /> View portfolio
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="admin-nav-link w-full text-left hover:text-ink"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="admin-topbar sticky top-0 z-30">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold">Admin dashboard</p>
              <p className="truncate text-[11px] text-muted">{user?.email}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link to="/" className="btn btn--dark btn--sm hidden sm:inline-flex">
                <ExternalLink size={13} /> View site
              </Link>
              <button type="button" onClick={signOut} className="btn btn--pale btn--sm">
                <LogOut size={13} /> Sign out
              </button>
            </div>
          </div>

          <nav
            className="flex gap-1 overflow-x-auto border-t border-line px-2 py-2 lg:hidden"
            aria-label="Admin mobile"
          >
            {items.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `admin-nav-link whitespace-nowrap px-3 py-2 text-xs${isActive ? ' is-active' : ''}`
                }
              >
                <Icon size={14} /> {label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
