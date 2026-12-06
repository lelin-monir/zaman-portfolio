import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, Github, CheckCircle2, Target, UserRound } from 'lucide-react';
import { getProject, getSite } from '../../lib/api';
import { useSeo } from '../../lib/seo';

export function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const { data: siteData } = useQuery({ queryKey: ['site'], queryFn: getSite, staleTime: 60_000 });
  const { data, isLoading, error } = useQuery({
    queryKey: ['project', slug],
    queryFn: () => getProject(slug),
    enabled: Boolean(slug),
  });

  const p = data?.data;
  const site = siteData?.data;
  const ownerName = site?.ownerName || 'Mohmmad Monir';

  useSeo({
    title: p ? `${p.seo?.title || p.title} | ${ownerName}` : `Project | ${ownerName}`,
    description: p?.seo?.description || p?.shortDescription,
    image: p?.coverImage?.url || site?.seoDefaults?.ogImage?.url,
    path: slug ? `/projects/${slug}` : undefined,
    type: 'article',
    noindex: !p,
    jsonLd: p
      ? {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: p.title,
          description: p.shortDescription,
          url: `${window.location.origin}/projects/${p.slug}`,
          image: p.coverImage?.url || undefined,
          datePublished: p.publishedAt || undefined,
          keywords: (p.technologies || []).join(', ') || undefined,
          author: { '@type': 'Person', name: ownerName },
        }
      : undefined,
  });

  if (isLoading) return <div className="container-shell py-16 text-muted">Loading…</div>;
  if (error || !p) {
    return (
      <div className="container-shell py-16">
        <p className="text-muted">Project not found or not published.</p>
        <Link to="/projects" className="mt-4 inline-flex items-center gap-2 text-sm text-accent hover:underline">
          <ArrowLeft size={15} /> Back to projects
        </Link>
      </div>
    );
  }

  const gallery = (p.gallery || []).filter((m) => m?.url);

  return (
    <div className="container-shell py-16">
      <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
        <ArrowLeft size={15} /> Back to projects
      </Link>
      <p className="section-kicker mt-8">{p.category || 'Project'}</p>
      <h1 className="section-title mt-3 max-w-3xl">{p.title}</h1>
      {p.shortDescription && <p className="mt-5 max-w-3xl text-lg leading-8 text-muted">{p.shortDescription}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        {p.liveUrl && (
          <a href={p.liveUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white dark:text-teal-950">
            Live site <ExternalLink size={15} />
          </a>
        )}
        {p.sourceUrl && (
          <a href={p.sourceUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface-2">
            <Github size={15} /> Source
          </a>
        )}
      </div>

      {p.coverImage?.url && (
        <img
          src={p.coverImage.url}
          alt={p.coverImage.alt || `${p.title} cover`}
          className="mt-10 w-full rounded-2xl border border-line object-cover"
        />
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          {(p.problem || p.role) && (
            <div className="grid gap-6 sm:grid-cols-2">
              {p.problem && (
                <div className="card p-6">
                  <h2 className="flex items-center gap-2 font-display text-xl text-ink">
                    <Target size={18} className="text-accent" /> Problem & goal
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">{p.problem}</p>
                </div>
              )}
              {p.role && (
                <div className="card p-6">
                  <h2 className="flex items-center gap-2 font-display text-xl text-ink">
                    <UserRound size={18} className="text-accent" /> My role
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">{p.role}</p>
                </div>
              )}
            </div>
          )}

          <div className="card p-6 sm:p-8">
            <h2 className="font-display text-xl text-ink">Overview</h2>
            <div className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">
              {p.description || 'Details will be added soon.'}
            </div>
          </div>

          {p.features && p.features.length > 0 && (
            <div className="card p-6 sm:p-8">
              <h2 className="font-display text-xl text-ink">Features</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm leading-6 text-muted">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {gallery.length > 0 && (
            <div>
              <h2 className="font-display text-xl text-ink">Screenshots</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {gallery.map((m, i) => (
                  <a
                    key={`${m.url}-${i}`}
                    href={m.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="overflow-hidden rounded-xl border border-line bg-surface-2"
                  >
                    <img
                      src={m.url}
                      alt={m.alt || `${p.title} screenshot ${i + 1}`}
                      loading="lazy"
                      className="h-56 w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <div className="card p-6">
            <h2 className="text-sm font-semibold text-ink">Technology</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {(p.technologies?.length ? p.technologies : ['To be confirmed']).map((t) => (
                <span key={t} className="rounded-full border border-line bg-surface-2 px-3 py-1 text-xs text-muted">
                  {t}
                </span>
              ))}
            </div>
          </div>
          {p.publishedAt && (
            <div className="card p-6">
              <h2 className="text-sm font-semibold text-ink">Published</h2>
              <p className="mt-2 text-sm text-muted">
                {new Date(p.publishedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
              </p>
            </div>
          )}
          <div className="rounded-2xl border border-line bg-surface-2/40 p-6 text-sm leading-7 text-muted">
            Links and claims shown here are only what has been confirmed by the owner.
          </div>
        </aside>
      </div>
    </div>
  );
}
