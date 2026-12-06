import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSeo } from '../../lib/seo';

export function NotFoundPage() {
  useSeo({ title: 'Page not found | Mohmmad Monir', noindex: true });
  return (
    <div className="site-section">
      <div className="site-container">
        <div className="empty-state py-20">
          <p className="eyebrow">404</p>
          <h1 className="page-title !text-[clamp(36px,5vw,56px)]">Page not found.</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">
            The page you’re looking for doesn’t exist or has moved.
          </p>
          <Link to="/" className="btn btn--solid mt-7">
            <ArrowLeft size={15} /> Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
