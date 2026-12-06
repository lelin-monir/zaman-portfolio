import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { getSite, getExperience, getEducation, getSkills, getCertificates } from '../../lib/api';
import { useSeo, personJsonLd } from '../../lib/seo';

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
    <div className="container-shell py-16">
      <p className="section-kicker">About</p>
      <h1 className="section-title mt-3">Background & journey</h1>
      <p className="mt-6 max-w-3xl text-muted leading-8 whitespace-pre-line">
        {site?.aboutSummary || site?.shortIntro || 'Bio coming soon. This section is managed from the admin dashboard and will only show confirmed information.'}
      </p>

      {site?.resume?.url && (
        <a
          href={site.resume.url}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface-2"
        >
          <Download size={16} /> Download CV
        </a>
      )}

      <div className="mt-14 grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-2xl text-ink">Experience</h2>
          <div className="mt-6 space-y-6">
            {experience.length === 0 && <p className="text-sm text-muted card p-6">No experience entries published yet.</p>}
            {experience.map((e) => (
              <div key={e._id} className="border-l-2 border-accent/30 pl-5">
                <p className="font-medium text-ink">{e.role}</p>
                <p className="text-sm text-muted">{e.company}{e.location ? ` · ${e.location}` : ''}</p>
                <p className="mt-1 text-xs uppercase tracking-wide text-muted">
                  {e.startDate || 'Date TBD'} — {e.isCurrent ? 'Present' : (e.endDate || 'TBD')}{e.employmentType ? ` · ${e.employmentType}` : ''}
                </p>
                {e.description && <p className="mt-3 text-sm leading-7 text-muted whitespace-pre-line">{e.description}</p>}
                {e.achievements && e.achievements.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-muted">
                    {e.achievements.map((a) => <li key={a}>{a}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">Education</h2>
          <div className="mt-6 space-y-6">
            {education.length === 0 && <p className="text-sm text-muted card p-6">No education entries published yet.</p>}
            {education.map((e) => (
              <div key={e._id} className="border-l-2 border-accent/30 pl-5">
                <p className="font-medium text-ink">{e.degree || e.field || 'Education'}</p>
                <p className="text-sm text-muted">{e.institution}</p>
                <p className="mt-1 text-xs uppercase tracking-wide text-muted">{e.startDate || 'TBD'} — {e.endDate || 'TBD'}</p>
                {e.description && <p className="mt-3 text-sm leading-7 text-muted">{e.description}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-14">
        <h2 className="font-display text-2xl text-ink">Skills</h2>
        {skills.length === 0 ? (
          <p className="mt-6 text-sm text-muted card p-6">No skills published yet.</p>
        ) : (
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(groupedSkills).map(([category, items]) => (
              <div key={category}>
                <h3 className="text-sm font-semibold text-ink">{category}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {items.map((s) => (
                    <span key={s._id} className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm text-ink">
                      {s.name}{s.proficiencyLabel ? <span className="text-muted"> · {s.proficiencyLabel}</span> : ''}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl text-ink">Certificates</h2>
        {certificates.length === 0 ? (
          <p className="mt-6 text-sm text-muted card p-6">No certificates published yet.</p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {certificates.map((c) => (
              <div key={c._id} className="card p-5">
                <p className="font-medium text-ink">{c.title}</p>
                <p className="mt-1 text-sm text-muted">
                  {c.issuer || 'Issuer TBD'}{c.issueDate ? ` · ${c.issueDate}` : ''}
                </p>
                {c.credentialUrl && (
                  <a href={c.credentialUrl} target="_blank" rel="noreferrer noopener" className="mt-3 inline-block text-sm text-accent hover:underline">
                    View credential
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
