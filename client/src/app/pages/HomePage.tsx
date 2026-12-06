import { ArrowRight, Download, Mail, MapPin, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getSite, getProjects, getSkills, getExperience, getEducation } from '../../lib/api';
import { useSeo, personJsonLd } from '../../lib/seo';

export function HomePage() {
  const { data } = useQuery({
    queryKey: ['site'],
    queryFn: getSite,
    staleTime: 60_000,
  });
  const { data: projectsData } = useQuery({
    queryKey: ['projects', 'featured'],
    queryFn: () => getProjects('?featured=true'),
    staleTime: 60_000,
  });
  const { data: skillsData } = useQuery({
    queryKey: ['skills'],
    queryFn: getSkills,
    staleTime: 60_000,
  });
  const { data: experienceData } = useQuery({
    queryKey: ['experience'],
    queryFn: getExperience,
    staleTime: 60_000,
  });
  const { data: educationData } = useQuery({
    queryKey: ['education'],
    queryFn: getEducation,
    staleTime: 60_000,
  });

  const site = data?.data;
  const featured = projectsData?.data ?? [];
  const skills = skillsData?.data ?? [];
  const experience = experienceData?.data ?? [];
  const education = educationData?.data ?? [];
  const name = site?.ownerName || 'Mohmmad Monir';
  const headline = site?.headline || 'MERN Web Developer';
  const intro =
    site?.shortIntro ||
    'Passionate Full Stack Developer with 3 years of experience crafting scalable, intuitive applications. Skilled in React, Node.js, Express, MongoDB, and the modern ecosystem including Redux, TypeScript, Tailwind, and JWT.';
  const ogImage = site?.seoDefaults?.ogImage?.url || site?.profileImage?.url;

  useSeo({
    title: site?.ownerName ? `${site.ownerName} | ${site.headline}` : 'Mohmmad Monir | MERN Web Developer',
    description: site?.shortIntro || site?.seoDefaults?.description || intro,
    image: ogImage,
    path: '/',
    type: 'profile',
    jsonLd: personJsonLd({
      name,
      headline,
      description: site?.shortIntro || site?.aboutSummary,
      image: site?.profileImage?.url,
      location: site?.contact?.showLocation ? site?.contact?.location : undefined,
      email: site?.contact?.email,
      social: site?.socialLinks,
    }),
  });

  const groupedSkills = skills.reduce<Record<string, typeof skills>>((acc, skill) => {
    const key = skill.category || 'Other';
    (acc[key] ||= []).push(skill);
    return acc;
  }, {});

  return (
    <div>
      <section className="container-shell grid gap-10 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-24">
        <div>
          <p className="section-kicker">Portfolio</p>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            {name}
            <span className="mt-3 block text-2xl font-medium text-muted sm:text-3xl">
              Building scalable, intuitive web applications.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted sm:text-lg">{headline}</p>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted">{intro}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent/90 dark:text-teal-950"
            >
              View Projects <ArrowRight size={16} />
            </Link>
            {site?.resume?.url ? (
              <a
                href={site.resume.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface-2"
              >
                <Download size={16} /> Download CV
              </a>
            ) : (
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface-2"
              >
                <Download size={16} /> Request CV
              </Link>
            )}
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-ink"
            >
              <Mail size={16} /> Contact
            </Link>
          </div>

          {site?.contact?.showLocation && site.contact.location && (
            <p className="mt-8 inline-flex items-center gap-2 text-sm text-muted">
              <MapPin size={15} className="text-accent" /> {site.contact.location}
            </p>
          )}
        </div>

        <div className="relative">
          <div className="card relative overflow-hidden p-6 sm:p-8">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/10 blur-2xl" />
            <div className="absolute -bottom-8 left-10 h-32 w-32 rounded-full bg-accent/10 blur-2xl" />
            <p className="section-kicker">At a glance</p>
            {site?.profileImage?.url && (
              <img
                src={site.profileImage.url}
                alt={site.profileImage.alt || `${name} portrait`}
                className="mt-5 h-24 w-24 rounded-2xl object-cover ring-1 ring-line"
              />
            )}
            <div className="mt-6 grid gap-5">
              <Fact label="Focus" value="Practical web products for real workflows" />
              <Fact label="Background" value="Textile engineering + garment merchandising" />
              <Fact label="Stack" value="React, Next.js, Node.js, TypeScript, MongoDB" />
              <Fact label="Contact" value={site?.contact?.email || 'Use the contact form'} />
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2/70 p-4 text-sm leading-6 text-muted">
              <span>Have a project or role in mind?</span>
              <Link to="/contact" className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline">
                Get in touch <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line/70 bg-surface/40">
        <div className="container-shell grid gap-6 py-14 md:grid-cols-3">
          <InfoCard
            title="Textile & Merchandising"
            body="Grounded in garment operations, buyer communication, and production-aware thinking."
          />
          <InfoCard
            title="Full-Stack Development"
            body="Building maintainable MERN applications with clear data models and usable interfaces."
          />
          <InfoCard
            title="Practical Problem Solving"
            body="Focused on tools that reduce manual work and make information easier to act on."
          />
        </div>
      </section>

      <section className="container-shell py-16">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="section-kicker">Featured work</p>
            <h2 className="section-title mt-3">Selected projects.</h2>
          </div>
          <Link to="/projects" className="hidden text-sm font-medium text-accent hover:underline sm:inline-flex">
            All projects
          </Link>
        </div>
        <div className="mt-8 card p-8">
          {featured.length === 0 ? (
            <div className="text-center">
              <p className="font-display text-xl text-ink">Project case studies are being prepared.</p>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">
                Verified projects with real descriptions, screenshots, and links will appear here soon. No
                placeholder claims — only confirmed work.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 text-left md:grid-cols-2">
              {featured.map((p) => (
                <article key={p._id} className="overflow-hidden rounded-xl border border-line bg-surface">
                  {p.coverImage?.url && (
                    <img
                      src={p.coverImage.url}
                      alt={p.coverImage.alt || `${p.title} cover`}
                      loading="lazy"
                      className="h-48 w-full object-cover"
                    />
                  )}
                  <div className="p-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{p.category || 'Project'}</p>
                    <h3 className="mt-3 font-display text-2xl text-ink">{p.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-muted">{p.shortDescription}</p>
                    {p.technologies?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {p.technologies.slice(0, 5).map((t) => (
                          <span key={t} className="rounded-full border border-line bg-surface-2 px-3 py-1 text-xs text-muted">{t}</span>
                        ))}
                      </div>
                    )}
                    <Link to={`/projects/${p.slug}`} className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline">
                      View details <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {skills.length > 0 && (
        <section className="border-t border-line/70">
          <div className="container-shell py-14">
            <p className="section-kicker">Skills</p>
            <h2 className="section-title mt-3">Tools and strengths.</h2>
            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(groupedSkills).map(([category, items]) => (
                <div key={category}>
                  <h3 className="text-sm font-semibold text-ink">{category}</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {items.map((s) => (
                      <span key={s._id} className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm text-ink">
                        {s.name}
                        {s.proficiencyLabel ? <span className="text-muted"> · {s.proficiencyLabel}</span> : ''}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {(experience.length > 0 || education.length > 0) && (
        <section className="container-shell py-16">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="section-kicker">Journey</p>
              <h2 className="section-title mt-3">Experience & education.</h2>
            </div>
            <Link to="/about" className="text-sm font-medium text-accent hover:underline">
              Read more
            </Link>
          </div>
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {experience.length > 0 && (
              <div className="card p-6">
                <h3 className="font-display text-xl text-ink">Experience</h3>
                <div className="mt-5 space-y-5">
                  {experience.slice(0, 3).map((e) => (
                    <div key={e._id} className="border-l-2 border-accent/30 pl-4">
                      <p className="font-medium text-ink">{e.role}</p>
                      <p className="text-sm text-muted">{e.company}{e.location ? ` · ${e.location}` : ''}</p>
                      <p className="mt-1 text-xs uppercase tracking-wide text-muted">
                        {e.startDate || 'Date TBD'} — {e.isCurrent ? 'Present' : e.endDate || 'TBD'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {education.length > 0 && (
              <div className="card p-6">
                <h3 className="font-display text-xl text-ink">Education</h3>
                <div className="mt-5 space-y-5">
                  {education.slice(0, 3).map((e) => (
                    <div key={e._id} className="border-l-2 border-accent/30 pl-4">
                      <p className="font-medium text-ink">{e.degree || e.field || 'Education'}</p>
                      <p className="text-sm text-muted">{e.institution}</p>
                      <p className="mt-1 text-xs uppercase tracking-wide text-muted">
                        {e.startDate || 'TBD'} — {e.endDate || 'TBD'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="border-t border-line/70">
        <div className="container-shell flex flex-col items-start justify-between gap-6 py-14 sm:flex-row sm:items-center">
          <div>
            <p className="section-kicker">Contact</p>
            <h2 className="section-title mt-3">Let’s build something useful.</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted">
              Open to freelance projects, collaboration, and opportunities where textile operations and software
              meet.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent/90 dark:text-teal-950"
          >
            Contact me <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-3 text-sm">
      <span className="text-muted">{label}</span>
      <span className="font-medium text-ink break-words">{value}</span>
    </div>
  );
}

function InfoCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="p-2">
      <div className="mb-3 h-px w-10 bg-accent/60" />
      <h2 className="font-display text-xl text-ink">{title}</h2>
      <p className="mt-3 text-sm leading-7 text-muted">{body}</p>
    </div>
  );
}
