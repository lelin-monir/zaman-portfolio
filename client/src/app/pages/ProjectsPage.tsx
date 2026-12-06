import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { getProjects } from '../../lib/api';
import { useSeo } from '../../lib/seo';

function projectInitials(title: string) {
  return title
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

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
    () => Array.from(new Set(projects.map((project) => project.category).filter(Boolean))).sort(),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (category !== 'All' && project.category !== category) return false;
      if (!q) return true;
      const haystack = [
        project.title,
        project.shortDescription,
        project.description,
        project.category,
        ...(project.technologies || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, query, category]);

  useSeo({
    title: 'Projects | Mohmmad Monir',
    description:
      'Published web development projects by Mohmmad Monir, including e-commerce and business portfolio websites.',
    path: '/projects',
  });

  const hasFilters = query.trim().length > 0 || category !== 'All';

  return (
    <div className="site-section">
      <div className="site-container">
        <div className="page-head">
          <p className="eyebrow">Portfolio</p>
          <h1 className="page-title">My works.</h1>
          <p className="page-lead">
            A curated set of projects across e-commerce and business websites. Only verified,
            published work is listed here.
          </p>
        </div>

        {!isLoading && !error && projects.length > 0 && (
          <div className="mt-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="filter-row !mb-0">
              {['All', ...categories].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`filter-chip${category === item ? ' is-active' : ''}`}
                >
                  {item === 'All' ? 'All projects' : item}
                </button>
              ))}
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                  }}
                  className="filter-chip"
                >
                  Reset
                </button>
              )}
            </div>

            <label className="relative w-full md:max-w-xs">
              <span className="sr-only">Search projects</span>
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search projects…"
                className="search-field pl-10 pr-9"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-muted hover:text-ink"
                >
                  <X size={15} />
                </button>
              )}
            </label>
          </div>
        )}

        {isLoading && (
          <div className="project-grid mt-10">
            {[0, 1, 2].map((item) => (
              <div key={item} className="project-card animate-pulse">
                <div className="project-card__preview bg-surface-2" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-2/3 rounded bg-surface-2" />
                  <div className="h-3 w-full rounded bg-surface-2" />
                  <div className="h-3 w-4/5 rounded bg-surface-2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="empty-state mt-10 text-[#ffb4aa]">Could not load projects right now.</div>
        )}

        {!isLoading && !error && projects.length === 0 && (
          <div className="empty-state mt-10">
            <p className="text-lg font-extrabold text-ink">No published projects yet.</p>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">
              Projects will appear here once they are confirmed and published. This keeps the
              portfolio honest and free of placeholder claims.
            </p>
          </div>
        )}

        {!isLoading && !error && projects.length > 0 && filtered.length === 0 && (
          <div className="empty-state mt-10">
            <p className="text-lg font-extrabold text-ink">No projects match that filter.</p>
            <p className="mt-3 text-sm text-muted">Try a different keyword or category.</p>
          </div>
        )}

        {!isLoading && !error && filtered.length > 0 && (
          <div className="project-grid mt-10">
            {filtered.map((project) => (
              <article key={project._id} className="project-card">
                <div className="project-card__preview">
                  {project.coverImage?.url ? (
                    <img
                      src={project.coverImage.url}
                      alt={project.coverImage.alt || `${project.title} cover`}
                      loading="lazy"
                    />
                  ) : (
                    <div className="project-card__placeholder">
                      <span>{projectInitials(project.title)}</span>
                      <small>{project.category || 'Project'}</small>
                    </div>
                  )}
                  <span className="project-card__category">{project.category || 'Project'}</span>
                </div>
                <div className="project-card__body">
                  <h2 className="text-[17px] font-extrabold text-ink">{project.title}</h2>
                  <p className="mt-2">{project.shortDescription}</p>
                  {project.technologies?.length > 0 && (
                    <div className="project-card__tags">
                      {project.technologies.slice(0, 5).map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                    </div>
                  )}
                  <Link to={`/projects/${project.slug}`} className="project-card__action">
                    View case study <ArrowUpRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
