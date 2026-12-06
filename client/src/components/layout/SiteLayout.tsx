import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { ChatWidget } from '../chat/ChatWidget';
import { FaviconSync } from './FaviconSync';
import { RouteFallback } from '../ui/RouteFallback';

export function SiteLayout() {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <FaviconSync />
      <Header />
      <main id="main" className="min-h-[calc(100vh-8rem)]">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
