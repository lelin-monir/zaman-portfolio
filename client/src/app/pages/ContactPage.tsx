import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { getSite, sendContact, ApiRequestError } from '../../lib/api';
import { useSeo } from '../../lib/seo';
import { Button } from '../../components/ui/Button';

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Enter a valid email').max(200),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10, 'Please write a bit more detail (10+ characters)').max(4000),
  website: z.string().max(0).optional(), // honeypot
});

type FormValues = z.infer<typeof schema>;

export function ContactPage() {
  const { data } = useQuery({ queryKey: ['site'], queryFn: getSite, staleTime: 60_000 });
  const site = data?.data;
  const [status, setStatus] = useState<{ kind: 'idle' | 'ok' | 'error'; text?: string }>({ kind: 'idle' });

  useSeo({
    title: 'Contact | Mohmmad Monir',
    description: 'Get in touch with Mohmmad Monir about projects, collaboration, or opportunities.',
    path: '/contact',
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { website: '' } });

  const onSubmit = async (values: FormValues) => {
    setStatus({ kind: 'idle' });
    try {
      const res = await sendContact(values);
      setStatus({ kind: 'ok', text: res.data.message || 'Message sent. Thank you.' });
      reset({ name: '', email: '', subject: '', message: '', website: '' });
    } catch (err) {
      const msg = err instanceof ApiRequestError ? err.message : 'Something went wrong. Please try again.';
      setStatus({ kind: 'error', text: msg });
    }
  };

  const contact = site?.contact;
  const hasPublicContact = Boolean(contact?.email || contact?.phone || (contact?.showLocation && contact?.location));
  const socials = [
    { label: 'GitHub', href: site?.socialLinks?.github },
    { label: 'LinkedIn', href: site?.socialLinks?.linkedin },
    { label: 'Facebook', href: site?.socialLinks?.facebook },
    { label: 'X', href: site?.socialLinks?.x },
    { label: 'Website', href: site?.socialLinks?.website },
  ].filter((s) => Boolean(s.href));

  return (
    <div className="container-shell py-16">
      <p className="section-kicker">Contact</p>
      <h1 className="section-title mt-3">Get in touch</h1>
      <p className="mt-6 max-w-2xl text-muted leading-7">
        Have a question, opportunity, or project in mind? Send a message and I’ll get back to you.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.9fr]">
        {contact?.formEnabled !== false ? (
        <div className="card p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5" noValidate>
            {/* Honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" tabIndex={-1} autoComplete="off" {...register('website')} />
            </div>

            <Field label="Name" error={errors.name?.message} htmlFor="name">
              <input id="name" autoComplete="name" className={inputClass} {...register('name')} />
            </Field>
            <Field label="Email" error={errors.email?.message} htmlFor="email">
              <input id="email" type="email" autoComplete="email" className={inputClass} {...register('email')} />
            </Field>
            <Field label="Subject (optional)" error={errors.subject?.message} htmlFor="subject">
              <input id="subject" className={inputClass} {...register('subject')} />
            </Field>
            <Field label="Message" error={errors.message?.message} htmlFor="message">
              <textarea id="message" rows={6} className={inputClass + ' resize-y'} {...register('message')} />
            </Field>

            {status.kind === 'ok' && (
              <p className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-100">
                {status.text}
              </p>
            )}
            {status.kind === 'error' && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200" role="alert">
                {status.text}
              </p>
            )}

            <div>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Sending…' : 'Send message'}
              </Button>
            </div>
          </form>
        </div>
        ) : (
          <div className="card p-6 sm:p-8">
            <p className="font-display text-xl text-ink">The message form is currently closed.</p>
            <p className="mt-3 text-sm leading-7 text-muted">
              {contact?.email
                ? 'Please reach out by email instead.'
                : 'Public contact details will appear here once confirmed.'}
            </p>
            {contact?.email && (
              <a href={`mailto:${contact.email}`} className="mt-4 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white dark:text-teal-950">
                Email {contact.email}
              </a>
            )}
          </div>
        )}

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="font-display text-xl text-ink">Contact details</h2>
            {hasPublicContact ? (
              <dl className="mt-4 space-y-3 text-sm">
                {contact?.email && (
                  <div>
                    <dt className="text-muted">Email</dt>
                    <dd className="mt-1 text-ink"><a className="hover:text-accent" href={`mailto:${contact.email}`}>{contact.email}</a></dd>
                  </div>
                )}
                {contact?.phone && (
                  <div>
                    <dt className="text-muted">Phone</dt>
                    <dd className="mt-1 text-ink">{contact.phone}</dd>
                  </div>
                )}
                {contact?.showLocation && contact?.location && (
                  <div>
                    <dt className="text-muted">Location</dt>
                    <dd className="mt-1 text-ink">{contact.location}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="mt-4 text-sm leading-7 text-muted">
                Public contact details will appear here once confirmed. For now, the message form is the best
                way to reach out.
              </p>
            )}
          </div>
          {socials.length > 0 && (
            <div className="card p-6">
              <h2 className="font-display text-xl text-ink">Elsewhere</h2>
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                {socials.map(({ label, href }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer noopener" className="rounded-full border border-line bg-surface px-3 py-1.5 text-ink hover:bg-surface-2">
                    {label}
                  </a>
                ))}
              </div>
            </div>
          )}
          <div className="rounded-2xl border border-line bg-surface-2/50 p-6 text-sm leading-7 text-muted">
            <p className="font-medium text-ink">A quick note</p>
            <p className="mt-2">
              This form stores your message securely so it can be reviewed. Please don’t include passwords or
              sensitive personal data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  'mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink placeholder:text-muted/70 focus:border-accent/50';

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
