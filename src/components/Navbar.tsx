import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { AppRoute } from '../types/wishora';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onScrollToSection?: (sectionId: string) => void;
}

export function Navbar({ route, onNavigate, onScrollToSection }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const goHomeSection = (sectionId?: string) => {
    setMobileOpen(false);
    if (route.view !== 'home') {
      onNavigate({ view: 'home' });
      if (sectionId) {
        window.setTimeout(() => onScrollToSection?.(sectionId), 120);
      }
      return;
    }
    if (sectionId) {
      onScrollToSection?.(sectionId);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#f2c264]/20 bg-[#152048]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Gold crest icon + single-line wordmark */}
        <button
          type="button"
          onClick={() => goHomeSection()}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2c264]"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2c264] shadow-sm"
          >
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 text-[#1a244a]" fill="currentColor">
              <path d="M12 2.5l2.2 6.8L21 12l-6.8 2.7L12 21.5l-2.2-6.8L3 12l6.8-2.7L12 2.5z" />
            </svg>
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-[#fffdf9]">
            Wishora
          </span>
        </button>

        {/* Zone 2: 4 clean single-line text links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium text-[#d7ddf0] md:flex"
        >
          <button
            type="button"
            onClick={() => goHomeSection()}
            className={`shrink-0 whitespace-nowrap border-b-2 pb-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2c264] ${
              route.view === 'home'
                ? 'border-[#f2c264] text-[#fffdf9]'
                : 'border-transparent hover:border-[#f2c264]/45 hover:text-[#fffdf9]'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate({ view: 'create' });
            }}
            className={`shrink-0 whitespace-nowrap border-b-2 pb-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2c264] ${
              route.view === 'create'
                ? 'border-[#f2c264] text-[#fffdf9]'
                : 'border-transparent hover:border-[#f2c264]/45 hover:text-[#fffdf9]'
            }`}
          >
            Create Wish
          </button>
          <button
            type="button"
            onClick={() => goHomeSection('designs')}
            className="shrink-0 whitespace-nowrap border-b-2 border-transparent pb-0.5 transition-colors hover:border-[#f2c264]/45 hover:text-[#fffdf9] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2c264]"
          >
            Designs
          </button>
          <button
            type="button"
            onClick={() => goHomeSection('faq')}
            className="shrink-0 whitespace-nowrap border-b-2 border-transparent pb-0.5 transition-colors hover:border-[#f2c264]/45 hover:text-[#fffdf9] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2c264]"
          >
            FAQ
          </button>
        </nav>

        {/* Zone 3: Mobile menu trigger (Admin accessible via direct /admin URL) */}
        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#f2c264]/30 text-[#fffdf9] hover:bg-white/10"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-[#f2c264]/20 bg-[#131c40] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => goHomeSection()}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#fffdf9] hover:bg-white/10"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate({ view: 'create' });
              }}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#fffdf9] hover:bg-white/10"
            >
              Create Wish
            </button>
            <button
              type="button"
              onClick={() => goHomeSection('designs')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#fffdf9] hover:bg-white/10"
            >
              Designs
            </button>
            <button
              type="button"
              onClick={() => goHomeSection('faq')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#fffdf9] hover:bg-white/10"
            >
              FAQ
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
