import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '../lib/theme';
import { AuthProvider } from '../lib/auth';
import { SiteLayout } from '../components/layout/SiteLayout';
import { RouteFallback } from '../components/ui/RouteFallback';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminLoginVerifyPage = lazy(() => import('./pages/admin/AdminLoginVerifyPage').then((m) => ({ default: m.AdminLoginVerifyPage })));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })));
const AdminProjectsPage = lazy(() => import('./pages/admin/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage })));
const AdminSkillsPage = lazy(() => import('./pages/admin/AdminSkillsPage').then((m) => ({ default: m.AdminSkillsPage })));
const AdminExperiencePage = lazy(() => import('./pages/admin/AdminExperiencePage').then((m) => ({ default: m.AdminExperiencePage })));
const AdminEducationPage = lazy(() => import('./pages/admin/AdminEducationPage').then((m) => ({ default: m.AdminEducationPage })));
const AdminCertificatesPage = lazy(() => import('./pages/admin/AdminCertificatesPage').then((m) => ({ default: m.AdminCertificatesPage })));
const AdminChatFAQsPage = lazy(() => import('./pages/admin/AdminChatFAQsPage').then((m) => ({ default: m.AdminChatFAQsPage })));
const AdminMessagesPage = lazy(() => import('./pages/admin/AdminMessagesPage').then((m) => ({ default: m.AdminMessagesPage })));
const RequireAuth = lazy(() => import('./pages/admin/RequireAuth').then((m) => ({ default: m.RequireAuth })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<SiteLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route
                path="/admin/login"
                element={
                  <Suspense fallback={<RouteFallback full />}>
                    <AdminLoginPage />
                  </Suspense>
                }
              />
              <Route
                path="/admin/login/verify"
                element={
                  <Suspense fallback={<RouteFallback full />}>
                    <AdminLoginVerifyPage />
                  </Suspense>
                }
              />
              <Route
                path="/admin"
                element={
                  <Suspense fallback={<RouteFallback full />}>
                    <RequireAuth>
                      <AdminLayout />
                    </RequireAuth>
                  </Suspense>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
                <Route path="projects" element={<AdminProjectsPage />} />
                <Route path="skills" element={<AdminSkillsPage />} />
                <Route path="experience" element={<AdminExperiencePage />} />
                <Route path="education" element={<AdminEducationPage />} />
                <Route path="certificates" element={<AdminCertificatesPage />} />
                <Route path="chat-faqs" element={<AdminChatFAQsPage />} />
                <Route path="messages" element={<AdminMessagesPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
