import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { getSite } from '../../lib/api';
import { useSeo } from '../../lib/seo';
import { ContactForm } from '../../components/contact/ContactForm';

export function ContactPage() {
  const { data } = useQuery({ queryKey: ['site'], queryFn: getSite, staleTime: 60_000 });
  const site = data?.data;
  const contact = site?.contact;
  const socials = [
    { label: 'GitHub', href: site?.socialLinks?.github },
    { label: 'LinkedIn', href: site?.socialLinks?.linkedin },
    { label: 'Facebook', href: site?.socialLinks?.facebook },
    { label: 'X', href: site?.socialLinks?.x },
    { label: 'Website', href: site?.socialLinks?.website },
  ].filter((social) => Boolean(social.href));

  useSeo({
    title: 'Contact | Mohmmad Monir',
    description: 'Get in touch with Mohmmad Monir about projects, collaboration, or opportunities.',
    path: '/contact',
  });

  return (
    <div className="site-section">
      <div className="site-container">
        <div className="page-head">
          <p className="eyebrow">Get in touch</p>
          <h1 className="page-title">Let’s talk.</h1>
          <p className="page-lead">
            Have a question, an opportunity, or a project in mind? Send a message and I’ll get back
            to you.
          </p>
        </div>

        <div className="contact-grid mt-10">
          {contact?.formEnabled !== false ? (
            <ContactForm />
          ) : (
            <div className="contact-form">
              <p className="text-lg font-extrabold text-ink">
                The message form is currently closed.
              </p>
              <p className="mt-3 text-sm leading-7 text-muted">
                {contact?.email
                  ? 'Please reach out by email instead.'
                  : 'Public contact details will appear here once confirmed.'}
              </p>
              {contact?.email && (
                <a href={`mailto:${contact.email}`} className="btn btn--solid mt-5">
                  <Mail size={15} /> Email {contact.email}
                </a>
              )}
            </div>
          )}

          <div className="space-y-5">
            <div className="card p-6">
              <h2 className="text-lg font-extrabold text-ink">Contact details</h2>
              <div className="mt-5 space-y-4">
                {contact?.email && (
                  <p className="contact-detail !mb-0">
                    <strong>
                      <Mail size={11} className="mr-1 inline" /> Email
                    </strong>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </p>
                )}
                {contact?.phone && (
                  <p className="contact-detail !mb-0">
                    <strong>
                      <Phone size={11} className="mr-1 inline" /> Phone
                    </strong>
                    <a href={`tel:${contact.phone}`}>{contact.phone}</a>
                  </p>
                )}
                {contact?.showLocation && contact?.location && (
                  <p className="contact-detail !mb-0">
                    <strong>
                      <MapPin size={11} className="mr-1 inline" /> Location
                    </strong>
                    {contact.location}
                  </p>
                )}
              </div>
            </div>

            {socials.length > 0 && (
              <div className="card p-6">
                <h2 className="text-lg font-extrabold text-ink">Elsewhere</h2>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {socials.map(({ label, href }) => (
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
              </div>
            )}

            <div className="rounded-xl border border-line bg-surface-2/50 p-6 text-sm leading-7 text-muted">
              <p className="font-bold text-ink">A quick note</p>
              <p className="mt-2">
                This form stores your message securely so it can be reviewed. Please don’t include
                passwords or sensitive personal data.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
