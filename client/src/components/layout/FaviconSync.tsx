import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSite } from '../../lib/api';

/**
 * Applies the admin-managed favicon on the public site. Falls back to the
 * static /favicon.svg when no custom favicon has been uploaded.
 */
export function FaviconSync() {
  const { data } = useQuery({ queryKey: ['site'], queryFn: getSite, staleTime: 60_000 });
  const url = data?.data?.favicon?.url;

  useEffect(() => {
    if (!url) return;
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    const previous = link.getAttribute('href');
    link.setAttribute('href', url);
    return () => {
      if (previous) link?.setAttribute('href', previous);
    };
  }, [url]);

  return null;
}
