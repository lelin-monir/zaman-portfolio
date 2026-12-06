import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getSite } from '../../lib/api';

export function Footer() {
  const year = new Date().getFullYear();
  const { data } = useQuery({ queryKey: ['site'], queryFn: getSite, staleTime: 60_000 });
  const site = data?.data;
  const name = site?.ownerName || 'Mohmmad Monir';
  const headline = site?.headline || 'MERN Web Developer';

  return (
    <footer className="site-footer">
      <p>
        {site?.footerText || `© ${year} ${name}`} <span className="text-muted">· {headline}</span>
      </p>
      <div className="flex items-center gap-4">
        <a href="/sitemap.xml">Sitemap</a>
        <Link to="/admin">Admin</Link>
      </div>
    </footer>
  );
}
