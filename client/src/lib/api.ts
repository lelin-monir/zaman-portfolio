const BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export type ApiError = {
  code: string;
  message: string;
  details?: unknown;
};

export class ApiRequestError extends Error {
  status: number;
  code: string;
  details?: unknown;
  constructor(status: number, error: ApiError) {
    super(error.message || 'Request failed');
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = error.code || 'REQUEST_FAILED';
    this.details = error.details;
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & { body?: unknown };

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    const err = payload?.error || { code: 'REQUEST_FAILED', message: res.statusText };
    throw new ApiRequestError(res.status, err);
  }

  return (payload as T) ?? ({} as T);
}

export type SiteData = {
  siteName: string;
  ownerName: string;
  headline: string;
  shortIntro: string;
  aboutSummary: string;
  profileImage: { url: string; alt: string };
  logo?: { url: string; alt: string };
  favicon?: { url: string; alt: string };
  resume: { url: string; fileName: string } | null;
  contact: {
    email: string;
    phone: string;
    location: string;
    showLocation: boolean;
    formEnabled: boolean;
  };
  socialLinks: Record<string, string>;
  seoDefaults: { title: string; description: string; ogImage?: { url: string; alt: string } };
  chatbot: { enabled: boolean; greeting: string };
  footerText: string;
};

export type Project = {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  problem?: string;
  role?: string;
  features?: string[];
  category: string;
  technologies: string[];
  coverImage?: { url: string; alt: string };
  gallery?: { url: string; alt: string }[];
  liveUrl?: string;
  sourceUrl?: string;
  featured: boolean;
  publishedAt?: string;
  seo?: { title?: string; description?: string };
};

export type Skill = { _id: string; name: string; category: string; description?: string; proficiencyLabel?: string };
export type Experience = { _id: string; company: string; role: string; employmentType?: string; location?: string; startDate?: string; endDate?: string; isCurrent: boolean; description?: string; achievements?: string[] };
export type Education = { _id: string; institution: string; degree?: string; field?: string; startDate?: string; endDate?: string; description?: string };
export type Certificate = { _id: string; title: string; issuer?: string; issueDate?: string; credentialUrl?: string };

export type AdminUser = { id: string; name: string; email: string; role: 'admin' | 'editor' };
export type MessageReply = { _id?: string; body: string; sentAt: string; resendEmailId?: string; sentBy?: string };
export type ContactMessage = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  source?: 'form' | 'email';
  messageId?: string;
  replies?: MessageReply[];
  createdAt: string;
};

export const getSite = () => api<{ data: SiteData }>('/public/site');
export const getHealth = () => api<{ data: { status: string; db: string } }>('/health');
export const getProjects = (q = '') => api<{ data: Project[]; meta: { total: number } }>(`/public/projects${q}`);
export const getProject = (slug: string) => api<{ data: Project }>(`/public/projects/${encodeURIComponent(slug)}`);
export const getSkills = () => api<{ data: Skill[] }>('/public/skills');
export const getExperience = () => api<{ data: Experience[] }>('/public/experience');
export const getEducation = () => api<{ data: Education[] }>('/public/education');
export const getCertificates = () => api<{ data: Certificate[] }>('/public/certificates');
export const sendContact = (body: { name: string; email: string; subject?: string; message: string; website?: string }) =>
  api<{ data: { ok: boolean; message: string } }>('/public/contact', { method: 'POST', body });

export const sendChat = (body: { message: string; sessionId?: string }) =>
  api<{ data: { reply: string; fallback?: boolean; disabled?: boolean } }>('/public/chat', { method: 'POST', body });
export const getChatFAQs = () => api<{ data: { _id: string; question: string; answer: string; tags?: string[] }[] }>('/public/chat/faqs');

// Auth/admin
export const login = (body: { email: string; password: string }) => api<{ data: { user: AdminUser } }>('/auth/login', { method: 'POST', body });
export const requestLoginLink = (email: string) =>
  api<{ data: { ok: boolean; message: string } }>('/auth/login-link', { method: 'POST', body: { email } });
export const verifyLoginLink = (token: string) =>
  api<{ data: { user: AdminUser } }>('/auth/login-link/verify', { method: 'POST', body: { token } });
export const logout = () => api<{ data: { ok: boolean } }>('/auth/logout', { method: 'POST' });
export const me = () => api<{ data: { user: AdminUser } }>('/auth/me');
export const getDashboard = () => api<{ data: { counts: Record<string, number>; recentMessages?: { _id: string; name: string; email: string; subject: string; status: string; createdAt: string }[] } }>('/admin/dashboard');
export const getAdminSettings = () => api<{ data: any }>('/admin/site-settings');
export const saveAdminSettings = (body: any) => api<{ data: any }>('/admin/site-settings', { method: 'PUT', body });
export const adminList = <T>(resource: string) => api<{ data: T[]; meta?: any }>(`/admin/${resource}`);
export const adminCreate = <T>(resource: string, body: any) => api<{ data: T }>(`/admin/${resource}`, { method: 'POST', body });
export const adminUpdate = <T>(resource: string, id: string, body: any) => api<{ data: T }>(`/admin/${resource}/${id}`, { method: 'PUT', body });
export const adminDelete = (resource: string, id: string) => api<{ data: { ok: boolean } }>(`/admin/${resource}/${id}`, { method: 'DELETE' });
export const adminPatch = <T>(resource: string, id: string, body: any) => api<{ data: T }>(`/admin/${resource}/${id}`, { method: 'PATCH', body });
export const adminReplyMessage = (id: string, body: string) =>
  api<{ data: ContactMessage }>(`/admin/messages/${id}/reply`, { method: 'POST', body: { body } });

export async function uploadFile(kind: 'image' | 'document', file: File, extra: Record<string, string> = {}) {
  const BASE = import.meta.env.VITE_API_BASE_URL || '/api';
  const fd = new FormData();
  fd.append('file', file);
  for (const [k, v] of Object.entries(extra)) fd.append(k, v);
  const res = await fetch(`${BASE}/admin/uploads/${kind}`, { method: 'POST', body: fd, credentials: 'include' });
  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const err = payload?.error || { code: 'UPLOAD_FAILED', message: res.statusText };
    throw new ApiRequestError(res.status, err);
  }
  return payload as { data: { url: string; publicId: string; fileName?: string; width?: number; height?: number; format?: string; resourceType?: string } };
}
