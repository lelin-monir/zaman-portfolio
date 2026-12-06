import { useEffect, useState, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Download,
  Facebook,
  Github,
  Globe,
  Linkedin,
  Mail,
  Menu,
  AtSign,
  X,
} from 'lucide-react';
import { getSite } from '../../lib/api';

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function Header() {
  const { data } = useQuery({ queryKey: ['site'], queryFn: getSite, staleTime: 60_000 });
  const site = data?.data;
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const name = site?.ownerName || 'Mohmmad Monir';
  const headline = site?.headline || 'MERN Web Developer';
  const photo = site?.profileImage?.url;
  const logo = site?.logo?.url;
  const initials = initialsOf(name);
  const firstName = name.split(/\s+/)[0] || name;
  const year = new Date().getFullYear();
  const socials = site?.socialLinks || {};
  const email = site?.contact?.email;

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  const handleNavClick = (to: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    const [path, hash] = to.split('#');
    const targetPath = path || '/';
    const samePath = location.pathname === targetPath;
    const sameHash = hash ? location.hash === `#${hash}` : !location.hash;
    if (samePath && sameHash) {
      event.preventDefault();
      if (hash) {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
    setOpen(false);
  };

  const navItems = [
    { to: '/', label: 'Home', active: location.pathname === '/' && !location.hash },
    { to: '/about', label: 'About Me', active: location.pathname === '/about' },
    {
      to: '/#services',
      label: 'My Services',
      active: location.pathname === '/' && location.hash === '#services',
    },
    {
      to: '/projects',
      label: 'My Works',
      active: location.pathname.startsWith('/projects'),
    },
    { to: '/contact', label: 'Get in Touch', active: location.pathname === '/contact' },
  ];

  const socialLinks = [
    { href: socials.github, label: 'GitHub', Icon: Github },
    { href: socials.linkedin, label: 'LinkedIn', Icon: Linkedin },
    { href: socials.facebook, label: 'Facebook', Icon: Facebook },
    { href: socials.x, label: 'X', Icon: AtSign },
    { href: socials.website, label: 'Website', Icon: Globe },
    { href: email ? `mailto:${email}` : '', label: 'Email', Icon: Mail },
  ].filter((item) => Boolean(item.href));

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#080a08]"
      >
        Skip to content
      </a>

      <aside className="site-sidebar" aria-label="Portfolio sidebar">
        <div className="site-sidebar__top">
          <div className="site-sidebar__portrait">
            {photo ? (
              <img src={photo} alt={site?.profileImage?.alt || `${name} portrait`} />
            ) : logo ? (
              <img src={logo} alt={site?.logo?.alt || name} className="object-contain p-6" />
            ) : (
              <div className="site-sidebar__monogram" aria-hidden="true">
                {initials}
              </div>
            )}
          </div>

          <div className="site-sidebar__identity">
            <span className="site-sidebar__signature" aria-hidden="true">
              {firstName}
            </span>
            <p className="site-sidebar__name">{name}</p>
            <p className="site-sidebar__role">{headline}</p>
          </div>
        </div>

        <nav className="site-sidebar__nav" aria-label="Primary">
          <ul>
            {navItems.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className={`site-nav-link${item.active ? ' is-active' : ''}`}
                  aria-current={item.active ? 'page' : undefined}
                  onClick={handleNavClick(item.to)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-sidebar__bottom">
          {site?.resume?.url && (
            <a
              href={site.resume.url}
              target="_blank"
              rel="noreferrer noopener"
              className="btn btn--pale btn--sm site-sidebar__resume"
            >
              <Download size={14} /> Download CV
            </a>
          )}

          {socialLinks.length > 0 && (
            <div className="site-social">
              {socialLinks.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noreferrer noopener' : undefined}
                  aria-label={label}
                  title={label}
                >
                  <Icon size={14} />
                </a>
              ))}
            </div>
          )}

          <p className="site-sidebar__copyright">
            © {year} {name}
            <br />
            <Link to="/admin">Admin dashboard</Link>
          </p>
        </div>
      </aside>

      <header className="site-mobile-header">
        <div className="flex h-[68px] items-center justify-between gap-4 px-5">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            {photo ? (
              <img
                src={photo}
                alt=""
                className="h-9 w-9 shrink-0 rounded-full border border-accent object-cover"
              />
            ) : (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-accent bg-accent/10 text-[11px] font-extrabold tracking-tight text-accent-deep">
                {initials}
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate text-sm font-extrabold leading-tight">{name}</span>
              <span className="block truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                {headline}
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="grid h-10 w-10 shrink-0 place-items-center rounded border border-line bg-surface text-ink"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {open && (
          <nav className="border-t border-accent/15 bg-surface/95 px-5 pb-5 backdrop-blur" aria-label="Mobile">
            <div className="flex flex-col">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`border-b border-line/70 py-3 text-sm font-semibold ${
                    item.active ? 'text-accent-deep' : 'text-ink'
                  }`}
                  onClick={handleNavClick(item.to)}
                >
                  {item.label}
                </Link>
              ))}
              <Link to="/admin" className="py-3 text-sm font-semibold text-muted">
                Admin dashboard
              </Link>
              {site?.resume?.url && (
                <a
                  href={site.resume.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn--pale btn--sm mt-3 self-start"
                >
                  <Download size={14} /> Download CV
                </a>
              )}
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
