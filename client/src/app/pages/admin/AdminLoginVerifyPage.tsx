import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../lib/auth';
import { ApiRequestError } from '../../../lib/api';
import { useSeo } from '../../../lib/seo';

/** Opened from the emailed sign-in link: /admin/login/verify#token=… */
export function AdminLoginVerifyPage() {
  useSeo({ title: 'Signing in | Mohmmad Monir', noindex: true });
  const { loginWithLink } = useAuth();
  const nav = useNavigate();
  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    // Strict mode runs effects twice in development; a link only works once.
    if (started.current) return;
    started.current = true;

    const token = new URLSearchParams(window.location.hash.slice(1)).get('token') || '';
    // Drop the token from the address bar and history straight away.
    window.history.replaceState(null, '', window.location.pathname);

    if (!token) {
      setError('This sign-in link is incomplete. Ask for a new one.');
      return;
    }
    loginWithLink(token)
      .then(() => nav('/admin', { replace: true }))
      .catch((err) =>
        setError(err instanceof ApiRequestError ? err.message : 'Could not sign you in. Ask for a new link.')
      );
  }, [loginWithLink, nav]);

  return (
    <div className="min-h-screen bg-bg px-4 py-16 text-ink">
      <div className="mx-auto max-w-md card p-8">
        <p className="eyebrow">Admin</p>
        {error ? (
          <>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">Link didn’t work</h1>
            <p className="mt-3 text-sm leading-6 text-[#ffb4aa]" role="alert">{error}</p>
            <Link to="/admin/login" className="btn btn--solid mt-6">Back to sign in</Link>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">Signing you in…</h1>
            <p className="mt-3 text-sm leading-6 text-muted" role="status">Checking your sign-in link.</p>
          </>
        )}
      </div>
    </div>
  );
}
