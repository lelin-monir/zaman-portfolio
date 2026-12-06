import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { getProjects } from '../../lib/api';
import { useSeo } from '../../lib/seo';

export function ProjectsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['projects'],
    queryFn: () => getProjects(),
    staleTime: 60_000,
  });

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const projects = data?.data ?? [];

  const categories = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category).filter(Boolean))).sort(),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      const haystack = [p.title, p.shortDescription, p.description, p.category, ...(p.technologies || [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, query, category]);

  useSeo({
    title: 'Projects | Mohmmad Monir',
    description: 'Published web development projects by Mohmmad Monir, including e-commerce and business portfolio websites.',
    path: '/projects',
  });

  const hasFilters = query.trim().length > 0 || category !== 'All';

  return (
    <div className="container-shell py-16">
      <p className="section-kicker">Projects</p>
      <h1 className="section-title mt-3">Selected work</h1>
      <p className="mt-6 max-w-2xl text-muted leading-7">
        A curated set of projects. Only verified, published work is listed here.
      </p>

      {isLoading && <div className="mt-10 card p-8 text-sm text-muted">Loading projects…</div>}
      {error && (
        <div className="mt-10 card p-8 text-sm text-red-600 dark:text-red-400">Could not load projects.</div>
      )}

      {!isLoading && !error && projects.length > 0 && (
        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search projects</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, technology, or keyword…"
              className="w-full rounded-xl border border-line bg-bg py-2.5 pl-9 pr-9 text-sm text-ink"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:text-ink"
              >
                <X size={15} />
              </button>
            )}
          </label>
          <label className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-muted" />
            <span className="sr-only">Filter by category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink"
            >
              <option value="All">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          {hasFilters && (
            <button
              type="button"
              onClick={() => { setQuery(''); setCategory('All'); }}
              className="text-sm font-medium text-accent hover:underline"
            >
              Reset
            </button>
          )}
        </div>
      )}

      {!isLoading && !error && projects.length === 0 && (
        <div className="mt-10 card p-10 text-center">
          <p className="font-display text-xl text-ink">No published projects yet.</p>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">
            Projects will appear here once they’re confirmed and published. This keeps the portfolio honest and
            free of placeholder claims.
          </p>
        </div>
      )}

      {!isLoading && !error && projects.length > 0 && filtered.length === 0 && (
        <div className="mt-10 card p-10 text-center">
          <p className="font-display text-xl text-ink">No projects match that filter.</p>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">
            Try a different keyword or category.
          </p>
        </div>
      )}

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {filtered.map((p) => (
          <article key={p._id} className="card group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lift">
            {p.coverImage?.url && (
              <img
                src={p.coverImage.url}
                alt={p.coverImage.alt || `${p.title} cover`}
                loading="lazy"
                className="h-52 w-full object-cover"
              />
            )}
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{p.category || 'Project'}</p>
                {p.featured && <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-medium text-accent-ink">Featured</span>}
              </div>
              <h2 className="mt-4 font-display text-2xl text-ink">{p.title}</h2>
              <p className="mt-3 text-sm leading-7 text-muted">{p.shortDescription}</p>
              {p.technologies?.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.technologies.slice(0, 6).map((t) => (
                    <span key={t} className="rounded-full border border-line bg-surface-2 px-3 py-1 text-xs text-muted">
                      {t}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-auto pt-6">
                <Link
                  to={`/projects/${p.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
                >
                  View details <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
