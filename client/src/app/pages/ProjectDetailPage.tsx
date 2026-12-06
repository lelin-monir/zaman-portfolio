import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Target,
  UserRound,
} from 'lucide-react';
import { getProject, getSite } from '../../lib/api';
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

export function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const { data: siteData } = useQuery({ queryKey: ['site'], queryFn: getSite, staleTime: 60_000 });
  const { data, isLoading, error } = useQuery({
    queryKey: ['project', slug],
    queryFn: () => getProject(slug),
    enabled: Boolean(slug),
  });

  const project = data?.data;
  const site = siteData?.data;
  const ownerName = site?.ownerName || 'Mohmmad Monir';

  useSeo({
    title: project ? `${project.seo?.title || project.title} | ${ownerName}` : `Project | ${ownerName}`,
    description: project?.seo?.description || project?.shortDescription,
    image: project?.coverImage?.url || site?.seoDefaults?.ogImage?.url,
    path: slug ? `/projects/${slug}` : undefined,
    type: 'article',
    noindex: !project,
    jsonLd: project
      ? {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description: project.shortDescription,
          url: `${window.location.origin}/projects/${project.slug}`,
          image: project.coverImage?.url || undefined,
          datePublished: project.publishedAt || undefined,
          keywords: (project.technologies || []).join(', ') || undefined,
          author: { '@type': 'Person', name: ownerName },
        }
      : undefined,
  });

  if (isLoading) {
    return (
      <div className="site-section">
        <div className="site-container text-muted">Loading project…</div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="site-section">
        <div className="site-container">
          <div className="empty-state">
            <p className="text-lg font-extrabold text-ink">Project not found.</p>
            <p className="mt-3 text-sm text-muted">It may be unpublished or the link may have changed.</p>
            <Link to="/projects" className="btn btn--solid mt-6">
              <ArrowLeft size={15} /> Back to projects
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const gallery = (project.gallery || []).filter((media) => media?.url);

  return (
    <div className="site-section">
      <div className="site-container">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
        >
          <ArrowLeft size={15} /> Back to projects
        </Link>

        <div className="mt-8">
          <span className="inline-block rounded-[3px] bg-accent px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.09em] text-[#080a08]">
            {project.category || 'Project'}
          </span>
          <h1 className="page-title mt-5">{project.title}</h1>
          {project.shortDescription && <p className="page-lead">{project.shortDescription}</p>}

          <div className="mt-7 flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn--solid"
              >
                Live site <ExternalLink size={15} />
              </a>
            )}
            {project.sourceUrl && (
              <a
                href={project.sourceUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn--dark"
              >
                <Github size={15} /> Source code
              </a>
            )}
            <Link to="/contact" className="btn btn--pale">
              Discuss a project <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        {project.coverImage?.url ? (
          <img
            src={project.coverImage.url}
            alt={project.coverImage.alt || `${project.title} cover`}
            className="mt-10 w-full rounded-xl border border-line object-cover"
          />
        ) : (
          <div className="mt-10 aspect-[16/7] w-full overflow-hidden rounded-xl border border-line">
            <div className="project-card__placeholder">
              <span className="!text-[clamp(48px,7vw,84px)]">{projectInitials(project.title)}</span>
              <small>{project.category || 'Project'}</small>
            </div>
          </div>
        )}

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-8">
            {(project.problem || project.role) && (
              <div className="grid gap-6 sm:grid-cols-2">
                {project.problem && (
                  <div className="card p-6">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                      <Target size={18} className="text-accent" /> Problem & goal
                    </h2>
                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">
                      {project.problem}
                    </p>
                  </div>
                )}
                {project.role && (
                  <div className="card p-6">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
                      <UserRound size={18} className="text-accent" /> My role
                    </h2>
                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">
                      {project.role}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="card p-6 sm:p-8">
              <h2 className="text-lg font-extrabold text-ink">Overview</h2>
              <div className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">
                {project.description || 'Details will be added soon.'}
              </div>
            </div>

            {project.features && project.features.length > 0 && (
              <div className="card p-6 sm:p-8">
                <h2 className="text-lg font-extrabold text-ink">Features</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {project.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm leading-6 text-muted"
                    >
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent" /> {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {gallery.length > 0 && (
              <div>
                <h2 className="text-lg font-extrabold text-ink">Screenshots</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {gallery.map((media, index) => (
                    <a
                      key={`${media.url}-${index}`}
                      href={media.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="overflow-hidden rounded-xl border border-line bg-surface-2"
                    >
                      <img
                        src={media.url}
                        alt={media.alt || `${project.title} screenshot ${index + 1}`}
                        loading="lazy"
                        className="h-56 w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-8 lg:self-start">
            <div className="card p-6">
              <h2 className="text-sm font-extrabold uppercase tracking-[0.12em] text-ink">
                Technology
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {(project.technologies?.length ? project.technologies : ['To be confirmed']).map(
                  (tech) => (
                    <span
                      key={tech}
                      className="rounded border border-line bg-surface-2 px-2.5 py-1 text-xs text-muted"
                    >
                      {tech}
                    </span>
                  )
                )}
              </div>
            </div>

            {project.publishedAt && (
              <div className="card p-6">
                <h2 className="text-sm font-extrabold uppercase tracking-[0.12em] text-ink">
                  Published
                </h2>
                <p className="mt-2 text-sm text-muted">
                  {new Date(project.publishedAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                  })}
                </p>
              </div>
            )}

            <div className="rounded-xl border border-line bg-surface-2/50 p-6 text-sm leading-7 text-muted">
              Links and claims shown here are only what has been confirmed by the owner.
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
