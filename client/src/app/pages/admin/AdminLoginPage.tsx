import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../../../lib/auth';
import { ApiRequestError, requestLoginLink } from '../../../lib/api';
import { useSeo } from '../../../lib/seo';
import { Button } from '../../../components/ui/Button';

export function AdminLoginPage() {
  useSeo({ title: 'Admin sign in | Mohmmad Monir', noindex: true });
  const { login, user } = useAuth();
  const nav = useNavigate();
  const loc = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkMessage, setLinkMessage] = useState('');

  if (user) {
    return <Navigate to={loc.state?.from || '/admin'} replace />;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
      nav(loc.state?.from || '/admin', { replace: true });
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  const sendLink = async () => {
    setError('');
    setLinkMessage('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter your admin email above first.');
      return;
    }
    setLinkBusy(true);
    try {
      const res = await requestLoginLink(email.trim());
      setLinkMessage(`${res.data.message} Check your inbox; the link expires in 15 minutes.`);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Could not send the link.');
    } finally {
      setLinkBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg px-4 py-16 text-ink">
      <div className="mx-auto max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
        >
          <ArrowLeft size={15} /> Back to portfolio
        </Link>

        <div className="card p-8">
          <span className="grid h-12 w-12 place-items-center rounded-full border border-accent bg-accent/10 text-sm font-extrabold text-accent-deep">
            MM
          </span>
          <p className="eyebrow mt-6">Admin</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">Sign in</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Manage projects, skills, experience, messages, and site settings.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="text-sm font-bold text-ink">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-2 w-full rounded border border-line bg-bg px-4 py-3 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="password" className="text-sm font-bold text-ink">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-2 w-full rounded border border-line bg-bg px-4 py-3 text-sm text-ink"
              />
            </div>
            {error && (
              <p className="text-sm text-[#ffb4aa]" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <div className="mt-6 border-t border-line pt-6">
            <p className="text-sm leading-6 text-muted">Prefer not to type a password? We’ll email you a link that signs you in.</p>
            <button
              type="button"
              onClick={sendLink}
              disabled={linkBusy}
              className="btn btn--pale mt-4 w-full justify-center"
            >
              {linkBusy ? 'Sending…' : 'Email me a sign-in link'}
            </button>
            {linkMessage && (
              <p className="mt-3 text-sm leading-6 text-accent" role="status">
                {linkMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
