import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Download, Mail, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getSite, getExperience, getEducation, getSkills, getCertificates } from '../../lib/api';
import { useSeo, personJsonLd } from '../../lib/seo';

function initialsOf(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function formatMonth(value?: string) {
  if (!value) return 'TBD';
  const [year, month] = value.split('-');
  if (!year || !month) return value;
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

export function AboutPage() {
  const siteQ = useQuery({ queryKey: ['site'], queryFn: getSite });
  const expQ = useQuery({ queryKey: ['experience'], queryFn: getExperience });
  const eduQ = useQuery({ queryKey: ['education'], queryFn: getEducation });
  const skillsQ = useQuery({ queryKey: ['skills'], queryFn: getSkills });
  const certQ = useQuery({ queryKey: ['certificates'], queryFn: getCertificates });

  const site = siteQ.data?.data;
  const experience = expQ.data?.data || [];
  const education = eduQ.data?.data || [];
  const skills = skillsQ.data?.data || [];
  const certificates = certQ.data?.data || [];
  const name = site?.ownerName || 'Mohmmad Monir';
  const headline = site?.headline || 'MERN Web Developer';
  const initials = initialsOf(name);
  const location = site?.contact?.showLocation ? site?.contact?.location : '';

  useSeo({
    title: site?.ownerName ? `About ${site.ownerName}` : 'About | Portfolio',
    description: site?.aboutSummary || site?.shortIntro || 'Background, experience, education, and skills.',
    image: site?.profileImage?.url || site?.seoDefaults?.ogImage?.url,
    path: '/about',
    type: 'profile',
    jsonLd: personJsonLd({
      name,
      headline: site?.headline,
      description: site?.aboutSummary || site?.shortIntro,
      image: site?.profileImage?.url,
      email: site?.contact?.email,
      location: site?.contact?.showLocation ? site?.contact?.location : undefined,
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
      <section className="site-section">
        <div className="site-container">
          <div className="about-grid">
            <div className="portrait-card">
              {site?.profileImage?.url ? (
                <img
                  src={site.profileImage.url}
                  alt={site.profileImage.alt || `${name} portrait`}
                  loading="lazy"
                />
              ) : (
                <div className="portrait-card__monogram">
                  <span>{initials}</span>
                  <small>
                    {headline}
                    {location ? ` · ${location}` : ''}
                  </small>
                </div>
              )}
            </div>

            <div className="about-copy">
              <p className="eyebrow">About me</p>
              <h1 className="page-title">{name}</h1>
              <p className="text-lg font-bold text-accent-deep">{headline}</p>
              <p className="mt-5">
                {site?.aboutSummary ||
                  site?.shortIntro ||
                  'Bio coming soon. This section is managed from the admin dashboard and will only show confirmed information.'}
              </p>

              {location && (
                <p className="mt-5 inline-flex items-center gap-2 text-sm text-muted">
                  <MapPin size={14} className="text-accent" /> {location}
                </p>
              )}

              {skills.length > 0 && (
                <div className="about-tools">
                  <h3>Core tools</h3>
                  <ul className="tool-badges">
                    {skills.slice(0, 12).map((skill) => (
                      <li key={skill._id}>{skill.name}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-7 flex flex-wrap gap-3">
                {site?.resume?.url && (
                  <a
                    href={site.resume.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn--solid"
                  >
                    <Download size={15} /> Download CV
                  </a>
                )}
                {site?.contact?.email && (
                  <a href={`mailto:${site.contact.email}`} className="btn btn--pale">
                    <Mail size={15} /> Email me
                  </a>
                )}
                <Link to="/projects" className="btn btn--dark">
                  See my work <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="site-section site-section--alt">
        <div className="site-container">
          <div className="section-heading">
            <p className="eyebrow">Journey</p>
            <h2>Experience & education.</h2>
          </div>

          <div className="grid gap-10 lg:grid-cols-2">
            <section>
              <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-ink">
                Experience
              </h3>
              <div className="timeline">
                {experience.length === 0 && (
                  <p className="text-sm text-muted">No experience entries published yet.</p>
                )}
                {experience.map((entry) => (
                  <div key={entry._id} className="timeline__item">
                    <p className="timeline__role">{entry.role}</p>
                    <p className="mt-1 text-sm text-muted">
                      {entry.company}
                      {entry.location ? ` · ${entry.location}` : ''}
                    </p>
                    <p className="timeline__meta">
                      {formatMonth(entry.startDate)} —{' '}
                      {entry.isCurrent ? 'Present' : formatMonth(entry.endDate)}
                      {entry.employmentType ? ` · ${entry.employmentType}` : ''}
                    </p>
                    {entry.description && <p className="timeline__body">{entry.description}</p>}
                    {entry.achievements && entry.achievements.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted">
                        {entry.achievements.map((achievement) => (
                          <li key={achievement}>{achievement}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-ink">
                Education
              </h3>
              <div className="timeline">
                {education.length === 0 && (
                  <p className="text-sm text-muted">No education entries published yet.</p>
                )}
                {education.map((entry) => (
                  <div key={entry._id} className="timeline__item">
                    <p className="timeline__role">
                      {entry.degree || entry.field || 'Education'}
                    </p>
                    <p className="mt-1 text-sm text-muted">{entry.institution}</p>
                    <p className="timeline__meta">
                      {formatMonth(entry.startDate)} — {formatMonth(entry.endDate)}
                    </p>
                    {entry.description && <p className="timeline__body">{entry.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container">
          <div className="section-heading">
            <p className="eyebrow">Capabilities</p>
            <h2>Skills & certifications.</h2>
          </div>

          {skills.length === 0 ? (
            <div className="empty-state">No skills published yet.</div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {Object.entries(groupedSkills).map(([category, items]) => (
                <div key={category} className="card p-6">
                  <h3 className="text-base font-extrabold text-ink">{category}</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {items.map((skill) => (
                      <span
                        key={skill._id}
                        className="rounded border border-line bg-surface-2 px-2.5 py-1.5 text-xs text-muted"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {certificates.length > 0 && (
            <div className="mt-12">
              <h3 className="text-sm font-extrabold uppercase tracking-[0.14em] text-ink">
                Certificates
              </h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {certificates.map((certificate) => (
                  <div key={certificate._id} className="card p-5">
                    <p className="font-bold text-ink">{certificate.title}</p>
                    <p className="mt-1 text-sm text-muted">
                      {certificate.issuer || 'Issuer TBD'}
                      {certificate.issueDate ? ` · ${certificate.issueDate}` : ''}
                    </p>
                    {certificate.credentialUrl && (
                      <a
                        href={certificate.credentialUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-accent-deep hover:underline"
                      >
                        View credential <ArrowUpRight size={13} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
