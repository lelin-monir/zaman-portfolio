import { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
};

export function Button({ variant = 'primary', size = 'md', className, ...props }: Props) {
  return (
    <button
      className={clsx(
        'btn',
        size === 'sm' && 'btn--sm',
        variant === 'primary' && 'btn--solid',
        variant === 'secondary' && 'btn--dark',
        variant === 'ghost' && 'btn--ghost',
        className
      )}
      {...props}
    />
  );
}
