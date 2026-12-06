import { Link } from 'react-router-dom';
import { useSeo } from '../../lib/seo';

export function NotFoundPage() {
  useSeo({ title: 'Page not found | Mohmmad Monir', noindex: true });
  return (
    <div className="container-shell py-24 text-center">
      <p className="section-kicker">404</p>
      <h1 className="section-title mt-3">Page not found</h1>
      <p className="mt-4 text-muted">The page you’re looking for doesn’t exist or has moved.</p>
      <Link to="/" className="mt-8 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white dark:text-teal-950">
        Go home
      </Link>
    </div>
  );
}
