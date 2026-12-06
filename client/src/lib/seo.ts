import { useEffect } from 'react';

type Seo = {
  title?: string;
  description?: string;
  image?: string;
  path?: string;
  noindex?: boolean;
  type?: 'website' | 'article' | 'profile';
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
};

const SITE_URL = (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '');
const JSON_LD_ID = 'seo-jsonld';

function siteOrigin() {
  if (SITE_URL) return SITE_URL;
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
}

function upsertMeta(attr: 'name' | 'property', key: string, content?: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!content) {
    if (el) el.setAttribute('content', '');
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href?: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!href) return;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(json: string) {
  let el = document.getElementById(JSON_LD_ID) as HTMLScriptElement | null;
  if (!json) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.id = JSON_LD_ID;
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.textContent = json;
}

export function useSeo({
  title,
  description,
  image,
  path,
  noindex = false,
  type = 'website',
  jsonLd,
}: Seo) {
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    if (title) document.title = title;
    if (description) upsertMeta('name', 'description', description);

    const origin = siteOrigin();
    const canonical = path && origin ? `${origin}${path}` : undefined;
    if (canonical) upsertLink('canonical', canonical);

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', type);
    if (canonical) upsertMeta('property', 'og:url', canonical);
    if (image) upsertMeta('property', 'og:image', image);

    upsertMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    if (image) upsertMeta('name', 'twitter:image', image);

    upsertMeta('name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow');
    upsertJsonLd(jsonLdString);

    return () => {
      // Route-level structured data should not leak onto the next page.
      upsertJsonLd('');
    };
  }, [title, description, image, path, noindex, type, jsonLdString]);
}

/** Person + WebSite structured data for the portfolio owner. */
export function personJsonLd(input: {
  name: string;
  headline?: string;
  description?: string;
  url?: string;
  image?: string;
  location?: string;
  email?: string;
  social?: Record<string, string>;
}) {
  const origin = siteOrigin();
  const sameAs = Object.values(input.social || {}).filter(Boolean);
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: input.name,
      jobTitle: input.headline || undefined,
      description: input.description || undefined,
      url: input.url || origin || undefined,
      image: input.image || undefined,
      email: input.email || undefined,
      address: input.location ? { '@type': 'PostalAddress', addressLocality: input.location } : undefined,
      sameAs: sameAs.length ? sameAs : undefined,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: input.name,
      url: origin || undefined,
    },
  ];
}
