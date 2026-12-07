import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Database,
  Download,
  Mail,
  MapPin,
  Server,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getSite, getProjects, getSkills } from '../../lib/api';
import { useSeo, personJsonLd } from '../../lib/seo';
import { ContactForm } from '../../components/contact/ContactForm';
import { AlbumRail } from '../../components/projects/AlbumRail';

const serviceIcons = [Code2, Server, Database, Wrench];
const serviceCopy: Record<string, string> = {
  Frontend: 'Responsive, accessible interfaces built with React, Next.js, and modern styling.',
  Backend: 'APIs, authentication, and server-side logic using Node.js and Express.',
  Database: 'Data modelling, queries, and persistence with MongoDB and MySQL.',
  Tools: 'The workflow, version control, and deployment tools behind every project.',
};

function initialsOf(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function projectInitials(title: string) {
  return initialsOf(title.replace(/[^a-zA-Z0-9\s]/g, ' '));
}

export function HomePage() {
  const { data } = useQuery({
    queryKey: ['site'],
    queryFn: getSite,
    staleTime: 60_000,
  });
  const { data: projectsData } = useQuery({
    queryKey: ['projects', 'home'],
    queryFn: () => getProjects(),
    staleTime: 60_000,
  });
  const { data: skillsData } = useQuery({
    queryKey: ['skills'],
    queryFn: getSkills,
    staleTime: 60_000,
  });

  const site = data?.data;
  const projects = projectsData?.data ?? [];
  const skills = skillsData?.data ?? [];
  const name = site?.ownerName || 'Mohmmad Monir';
  const headline = site?.headline || 'MERN Web Developer';
  const intro =
    site?.shortIntro ||
    'Passionate Full Stack Developer with 3 years of experience crafting scalable, intuitive applications. Skilled in React, Node.js, Express, MongoDB, and the modern ecosystem including Redux, TypeScript, Tailwind, and JWT.';
  const bio = site?.aboutSummary || site?.shortIntro || intro;
  const ogImage = site?.seoDefaults?.ogImage?.url || site?.profileImage?.url;
  const initials = initialsOf(name);
  const location = site?.contact?.showLocation ? site?.contact?.location : '';
  const socials = site?.socialLinks || {};
  const selectedProjects = [...projects]
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 3);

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

  const services = Object.entries(groupedSkills).slice(0, 4);
  const chipNames = ['React.js', 'Node.js', 'MongoDB', 'TypeScript'];
  const chips = chipNames.some((chip) => skills.some((skill) => skill.name === chip))
    ? chipNames.filter((chip) => skills.some((skill) => skill.name === chip)).slice(0, 4)
    : skills.slice(0, 4).map((skill) => skill.name);
  const stack = chips.length > 0 ? chips : ['React.js', 'Node.js', 'MongoDB', 'TypeScript'];
  const contact = site?.contact;
  const contactLinks = [
    { label: 'GitHub', href: socials.github },
    { label: 'LinkedIn', href: socials.linkedin },
    { label: 'Facebook', href: socials.facebook },
    { label: 'X', href: socials.x },
    { label: 'Website', href: socials.website },
  ].filter((item) => Boolean(item.href));

  return (
    <div>
      <section className="hero">
        <div className="hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">{headline}</p>
            <h1>
              Hi, I’m <span className="text-accent-deep">{name}</span>.
            </h1>
            <p className="hero__tagline">I build scalable, intuitive web applications.</p>
            <p className="hero__intro">{intro}</p>

            <div className="hero__actions">
              <Link to="/projects" className="btn btn--solid">
                View projects <ArrowRight size={16} />
              </Link>
              {site?.resume?.url ? (
                <a
                  href={site.resume.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn--pale"
                >
                  <Download size={16} /> Download CV
                </a>
              ) : (
                <Link to="/contact" className="btn btn--pale">
                  <Download size={16} /> Request CV
                </Link>
              )}
              <Link to="/contact" className="btn btn--dark">
                <Mail size={16} /> Let’s talk
              </Link>
            </div>

            <ul className="hero__tools" aria-label="Core stack">
              {stack.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            {location && (
              <p className="hero__location">
                <MapPin size={14} className="text-accent" /> {location}
              </p>
            )}
          </div>

          <div className="hero__visual" aria-hidden="true">
            <div className="hero-orb">
              <div className="hero-orb__ring" />
              <div className="hero-orb__ring hero-orb__ring--2" />
              <div className="hero-orb__core">
                <span className="hero-orb__monogram">{initials}</span>
                <span className="hero-orb__label">MERN Stack</span>
              </div>
            </div>

            {stack.slice(0, 4).map((item, index) => (
              <span key={item} className={`hero-chip hero-chip--${index + 1}`}>
                {item}
              </span>
            ))}

            <div className="hero-code">
              <div className="hero-code__bar">
                <span />
                <span />
                <span />
              </div>
              <code>
                <span className="tok-key">const</span> developer = {'{'}
                <br />
                &nbsp;&nbsp;name: <span className="tok-str">{JSON.stringify(name)}</span>,
                <br />
                &nbsp;&nbsp;role: <span className="tok-str">{JSON.stringify(headline)}</span>,
                <br />
                &nbsp;&nbsp;stack: <span className="tok-str">'MERN'</span>,
                <br />
                &nbsp;&nbsp;focus: <span className="tok-str">'scalable products'</span>,
                <br />
                {'}'};
              </code>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="site-section site-section--alt">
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
              <h2>A full-stack developer focused on real products.</h2>
              <p>{bio}</p>

              {skills.length > 0 && (
                <div className="about-tools">
                  <h3>Core tools</h3>
                  <ul className="tool-badges">
                    {skills.slice(0, 10).map((skill) => (
                      <li key={skill._id}>{skill.name}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/about" className="btn btn--pale">
                  More about me <ArrowUpRight size={15} />
                </Link>
                {site?.resume?.url && (
                  <a
                    href={site.resume.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn--dark"
                  >
                    <Download size={15} /> View CV
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="site-section">
        <div className="site-container">
          <div className="section-heading">
            <p className="eyebrow">Services</p>
            <h2>What I can help you build.</h2>
            <p>
              From the interface people use to the API and database behind it — here is the stack I
              work with every day.
            </p>
          </div>

          {services.length === 0 ? (
            <div className="empty-state">Skills and services will appear here once published.</div>
          ) : (
            <div className="service-grid">
              {services.map(([category, items], index) => {
                const Icon = serviceIcons[index] || Code2;
                return (
                  <article key={category} className="service-card">
                    <span className="service-card__icon">
                      <Icon size={20} />
                    </span>
                    <span className="service-card__number">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3>{category} Development</h3>
                    <p>{serviceCopy[category] || 'Skills and tools in this area of the stack.'}</p>
                    <div className="service-card__tags">
                      {items.slice(0, 6).map((item) => (
                        <span key={item._id}>{item.name}</span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section id="work" className="site-section site-section--alt">
        <div className="site-container">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="section-heading !mb-0">
              <p className="eyebrow">My works</p>
              <h2>Selected projects.</h2>
              <p>Only verified, published projects are shown here.</p>
            </div>
            <Link to="/projects" className="btn btn--dark">
              All projects <ArrowRight size={15} />
            </Link>
          </div>

          {selectedProjects.length === 0 ? (
            <div className="empty-state mt-10">Published projects will appear here.</div>
          ) : (
            <div className="project-grid mt-10">
              {selectedProjects.map((project) => (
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
                    <span className="project-card__category">
                      {project.category || 'Project'}
                    </span>
                  </div>
                  <div className="project-card__body">
                    <h3>{project.title}</h3>
                    <p>{project.shortDescription}</p>
                    {project.technologies?.length > 0 && (
                      <div className="project-card__tags">
                        {project.technologies.slice(0, 4).map((tech) => (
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
      </section>

      {projects.length > 1 && (
        <section id="shelf" className="site-section album-section">
          <div className="site-container">
            <div className="section-heading">
              <p className="eyebrow">The shelf</p>
              <h2>Every project, one sleeve each.</h2>
              <p>Hover or tab to a sleeve to pull the record out, then open it for the full case study.</p>
            </div>
          </div>
          <AlbumRail projects={projects} />
        </section>
      )}

      <section id="contact" className="site-section">
        <div className="site-container">
          <div className="contact-grid">
            <div>
              <p className="eyebrow">Get in touch</p>
              <h2 className="page-title !text-[clamp(32px,3.3vw,46px)]">Let’s build something useful.</h2>
              <p className="page-lead">
                Have a project, a role, or an idea in mind? Send a message and I’ll get back to you.
              </p>

              <div className="mt-8 space-y-4">
                {contact?.email && (
                  <p className="contact-detail">
                    <strong>Email</strong>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </p>
                )}
                {contact?.phone && (
                  <p className="contact-detail">
                    <strong>Phone</strong>
                    {contact.phone}
                  </p>
                )}
                {location && (
                  <p className="contact-detail">
                    <strong>Location</strong>
                    {location}
                  </p>
                )}
              </div>

              {contactLinks.length > 0 && (
                <div className="mt-7 flex flex-wrap gap-2.5">
                  {contactLinks.map(({ label, href }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn btn--dark btn--sm"
                    >
                      {label} <ArrowUpRight size={13} />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {contact?.formEnabled !== false ? (
              <ContactForm />
            ) : (
              <div className="contact-form">
                <p className="text-lg font-extrabold text-ink">The message form is currently closed.</p>
                <p className="mt-3 text-sm leading-7 text-muted">
                  {contact?.email
                    ? 'Please reach out by email instead.'
                    : 'Public contact details will appear here once confirmed.'}
                </p>
                {contact?.email && (
                  <a href={`mailto:${contact.email}`} className="btn btn--solid mt-5">
                    Email {contact.email}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
