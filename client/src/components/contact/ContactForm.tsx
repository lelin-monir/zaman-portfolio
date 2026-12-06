import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { sendContact, ApiRequestError } from '../../lib/api';
import { Button } from '../ui/Button';

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Enter a valid email').max(200),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10, 'Please write a bit more detail (10+ characters)').max(4000),
  website: z.string().max(0).optional(),
});

type FormValues = z.infer<typeof schema>;

export function ContactForm({ className = '' }: { className?: string }) {
  const [status, setStatus] = useState<{ kind: 'idle' | 'ok' | 'error'; text?: string }>({
    kind: 'idle',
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
      const msg =
        err instanceof ApiRequestError ? err.message : 'Something went wrong. Please try again.';
      setStatus({ kind: 'error', text: msg });
    }
  };

  return (
    <div className={`contact-form ${className}`}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" tabIndex={-1} autoComplete="off" {...register('website')} />
        </div>

        <div className="form-row">
          <Field label="Your name" error={errors.name?.message} htmlFor="name">
            <input
              id="name"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
          </Field>
          <Field label="Email address" error={errors.email?.message} htmlFor="email">
            <input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
            />
          </Field>
        </div>

        <Field label="Subject (optional)" error={errors.subject?.message} htmlFor="subject">
          <input id="subject" aria-invalid={Boolean(errors.subject)} {...register('subject')} />
        </Field>

        <Field label="Project details" error={errors.message?.message} htmlFor="message">
          <textarea
            id="message"
            rows={6}
            aria-invalid={Boolean(errors.message)}
            {...register('message')}
          />
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : 'Send message'}
          </Button>
          <p className="contact-note !mt-0 max-w-[290px]">
            Your message is stored securely so it can be reviewed. Please don’t send passwords or
            sensitive data.
          </p>
        </div>

        {status.kind === 'ok' && (
          <p className="form-status is-success" role="status">
            {status.text}
          </p>
        )}
        {status.kind === 'error' && (
          <p className="form-status is-error" role="alert">
            {status.text}
          </p>
        )}
      </form>
    </div>
  );
}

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
    <div className="form-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
