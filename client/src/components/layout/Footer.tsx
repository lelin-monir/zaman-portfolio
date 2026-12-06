import { useQuery } from '@tanstack/react-query';
import { getSite } from '../../lib/api';

export function Footer() {
  const year = new Date().getFullYear();
  const { data } = useQuery({ queryKey: ['site'], queryFn: getSite, staleTime: 60_000 });
  const site = data?.data;
  const name = site?.ownerName || 'Mohmmad Monir';
  const headline = site?.headline || 'MERN Web Developer';
  const socials = site?.socialLinks || {};
  const links = [
    { label: 'GitHub', href: socials.github },
    { label: 'LinkedIn', href: socials.linkedin },
    { label: 'Facebook', href: socials.facebook },
    { label: 'X', href: socials.x },
    { label: 'Website', href: socials.website },
  ].filter((l) => l.href);

  return (
    <footer className="border-t border-line/70 py-10">
      <div className="container-shell flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-lg text-ink">{name}</p>
          <p className="mt-1 text-sm text-muted">{headline}</p>
          {links.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              {links.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noreferrer noopener" className="text-accent hover:underline">
                  {l.label}
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="sm:text-right">
          <p className="text-sm text-muted">{site?.footerText || `© ${year} ${name}. All rights reserved.`}</p>
          <a href="/sitemap.xml" className="mt-2 inline-block text-xs text-muted hover:text-ink">Sitemap</a>
        </div>
      </div>
    </footer>
  );
}
