import { Link, NavLink } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '../../lib/theme';
import { getSite } from '../../lib/api';
import { Button } from '../ui/Button';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const { data } = useQuery({ queryKey: ['site'], queryFn: getSite, staleTime: 60_000 });
  const name = data?.data?.ownerName || 'Mohmmad Monir';
  const logo = data?.data?.logo?.url;
  const initial = (name.replace(/^Md\.?\s*/i, '').trim()[0] || 'M').toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/85 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <div className="container-shell flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3">
          {logo ? (
            <img src={logo} alt={name} className="h-9 w-auto max-w-[130px] object-contain" />
          ) : (
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/12 text-accent ring-1 ring-accent/20">
              <span className="font-display text-base font-semibold">{initial}</span>
            </span>
          )}
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight text-ink">{name}</div>
            <div className="text-[11px] uppercase tracking-[0.16em] text-muted">MERN Developer</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm transition-colors ${
                  isActive ? 'bg-accent-soft text-accent-ink' : 'text-muted hover:text-ink hover:bg-surface-2'
                }`
              }
              end={item.to === '/'}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-muted hover:text-ink"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden h-10 w-10 px-0"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </Button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-bg md:hidden" aria-label="Mobile">
          <div className="container-shell flex flex-col py-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-3 text-sm ${isActive ? 'bg-accent-soft text-accent-ink' : 'text-muted'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
