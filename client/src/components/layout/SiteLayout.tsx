import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { ChatWidget } from '../chat/ChatWidget';
import { FaviconSync } from './FaviconSync';
import { RouteFallback } from '../ui/RouteFallback';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      let attempts = 0;
      let frame = 0;
      const scrollToTarget = () => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        // The target may live in a lazily loaded page; retry briefly.
        if (attempts < 60) {
          attempts += 1;
          frame = window.requestAnimationFrame(scrollToTarget);
        }
      };
      frame = window.requestAnimationFrame(scrollToTarget);
      return () => window.cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);

  return null;
}

export function SiteLayout() {
  return (
    <div className="site-shell bg-bg text-ink">
      <FaviconSync />
      <ScrollManager />
      <Header />
      <div className="site-main">
        <main id="main">
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
      </div>
      <ChatWidget />
    </div>
  );
}
