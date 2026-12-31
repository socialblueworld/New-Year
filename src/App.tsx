import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CreateWishFlow } from './components/CreateWishFlow';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { LegalView } from './components/LegalView';
import { Navbar } from './components/Navbar';
import { RecipientWishPage } from './components/RecipientWishPage';
import { WinterCornerDecorations } from './components/WinterCornerDecorations';
import { wishoraAudio } from './lib/audio';
import { testFirestoreConnection } from './lib/firebase';
import { wishoraStore } from './lib/store';
import { recordVisitorLog } from './lib/tracking';
import type { AppRoute, ServerConfig, Wish, WishTheme } from './types/wishora';

function parseRouteFromPath(pathname: string): AppRoute {
  if (pathname === '/create') return { view: 'create' };
  if (pathname === '/admin') return { view: 'admin' };
  if (pathname === '/privacy') return { view: 'legal', tab: 'privacy' };
  if (pathname === '/terms') return { view: 'legal', tab: 'terms' };
  const wishMatch = pathname.match(/^\/wish\/([A-Za-z0-9_-]+)$/);
  if (wishMatch) {
    return { view: 'wish', slug: wishMatch[1] };
  }
  return { view: 'home' };
}

function routeToPath(route: AppRoute): string {
  switch (route.view) {
    case 'home':
      return '/';
    case 'create':
      return '/create';
    case 'admin':
      return '/admin';
    case 'wish':
      return `/wish/${encodeURIComponent(route.slug)}`;
    case 'legal':
      return `/${route.tab}`;
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseRouteFromPath(window.location.pathname) : { view: 'home' }
  );

  const [themes, setThemes] = useState<WishTheme[]>(() => wishoraStore.getThemes());
  const [wishes, setWishes] = useState<Wish[]>(() => wishoraStore.getWishes());
  const [serverConfig, setServerConfig] = useState<ServerConfig>({
    adminPasscodeConfigured: false,
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => wishoraStore.getSoundPreference());
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const refreshData = useCallback(() => {
    setThemes(wishoraStore.getThemes());
    setWishes(wishoraStore.getWishes());
  }, []);

  useEffect(() => {
    wishoraAudio.setEnabled(soundEnabled, false);
  }, [soundEnabled]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const lastLoggedPathRef = useRef<string | null>(null);

  useEffect(() => {
    testFirestoreConnection();
    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ServerConfig | null) => {
        if (data && typeof data.adminPasscodeConfigured === 'boolean') {
          setServerConfig(data);
        }
      })
      .catch(() => {
        // Stay gracefully in local admin claim mode if API isn't reachable
      });
  }, []);

  useEffect(() => {
    if (route.view === 'wish' || route.view === 'admin') return;
    const path = routeToPath(route);
    if (lastLoggedPathRef.current === path) return;
    lastLoggedPathRef.current = path;
    recordVisitorLog({ pagePath: path }).catch(() => {
      // Silently ignore logging errors so public pages stay smooth
    });
  }, [route]);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    if (typeof window !== 'undefined') {
      const target = routeToPath(next);
      if (window.location.pathname !== target) {
        window.history.pushState({}, '', target);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      wishoraAudio.setEnabled(next);
      wishoraStore.setSoundPreference(next);
      return next;
    });
  }, []);

  const handleToggleReducedMotion = useCallback(() => {
    setReducedMotion((prev) => !prev);
  }, []);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [reducedMotion]
  );

  const demoStats = wishoraStore.getAdminStats();

  // Recipient public wish view occupies the full immersive screen without navbar/footer chrome
  if (route.view === 'wish') {
    return (
      <RecipientWishPage
        slug={route.slug}
        themes={themes}
        soundEnabled={soundEnabled}
        reducedMotion={reducedMotion}
        onToggleSound={handleToggleSound}
        onNavigate={navigate}
      />
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#1a2653] text-[#fffdf9]">
      <Navbar route={route} onNavigate={navigate} onScrollToSection={scrollToSection} />

      {route.view !== 'admin' && (
        <WinterCornerDecorations
          variant="page"
          position="fixed"
          reducedMotion={reducedMotion}
          topOffsetClass="top-16"
        />
      )}

      <div className="relative z-10 flex-1">
        {route.view === 'home' && (
          <HomePage
            themes={themes}
            demoStats={{
              publishedWishes: demoStats.publishedWishes,
              activeThemes: demoStats.activeThemes,
              totalViews: demoStats.totalViews,
            }}
            soundEnabled={soundEnabled}
            reducedMotion={reducedMotion}
            onToggleSound={handleToggleSound}
            onToggleReducedMotion={handleToggleReducedMotion}
            onNavigate={navigate}
          />
        )}

        {route.view === 'create' && (
          <CreateWishFlow
            themes={themes}
            initialThemeId={route.initialThemeId}
            soundEnabled={soundEnabled}
            reducedMotion={reducedMotion}
            onToggleSound={handleToggleSound}
            onDataChanged={refreshData}
            onNavigate={navigate}
          />
        )}

        {route.view === 'admin' && (
          <AdminDashboard
            wishes={wishes}
            themes={themes}
            serverConfig={serverConfig}
            onDataChanged={refreshData}
            onNavigate={navigate}
          />
        )}

        {route.view === 'legal' && <LegalView tab={route.tab} onNavigate={navigate} />}
      </div>

      {route.view !== 'admin' && <Footer onNavigate={navigate} />}
    </div>
  );
}
