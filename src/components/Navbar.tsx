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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080817]/92">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => goHomeSection()}
          className="font-display gold-foil-text shrink-0 whitespace-nowrap text-xl font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a]"
        >
          Wishora
        </button>

        {/* Zone 2: 4 clean single-line text links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex"
        >
          <button
            type="button"
            onClick={() => goHomeSection()}
            className={`shrink-0 whitespace-nowrap border-b pb-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a] ${
              route.view === 'home'
                ? 'border-[#ffd36a] text-white'
                : 'border-transparent hover:border-white/30 hover:text-white'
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
            className={`shrink-0 whitespace-nowrap border-b pb-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a] ${
              route.view === 'create'
                ? 'border-[#ffd36a] text-white'
                : 'border-transparent hover:border-white/30 hover:text-white'
            }`}
          >
            Create Wish
          </button>
          <button
            type="button"
            onClick={() => goHomeSection('designs')}
            className="shrink-0 whitespace-nowrap border-b border-transparent pb-0.5 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a]"
          >
            Designs
          </button>
          <button
            type="button"
            onClick={() => goHomeSection('how-it-works')}
            className="shrink-0 whitespace-nowrap border-b border-transparent pb-0.5 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a]"
          >
            How It Works
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate({ view: 'admin' });
            }}
            className={`hidden shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd36a] md:inline-flex ${
              route.view === 'admin'
                ? 'border-[#ffd36a] bg-[#ffd36a]/15 text-[#ffd36a]'
                : 'border-[#ffd36a]/45 text-[#ffd36a] hover:bg-[#ffd36a]/10'
            }`}
          >
            Admin
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-slate-200 hover:bg-white/5 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-white/10 bg-[#0b0e24] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => goHomeSection()}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-white/5"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate({ view: 'create' });
              }}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-white/5"
            >
              Create Wish
            </button>
            <button
              type="button"
              onClick={() => goHomeSection('designs')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-white/5"
            >
              Designs
            </button>
            <button
              type="button"
              onClick={() => goHomeSection('how-it-works')}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-white/5"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate({ view: 'admin' });
              }}
              className="mt-1 rounded-lg border border-[#ffd36a]/40 px-3 py-2.5 text-left text-sm font-semibold text-[#ffd36a] hover:bg-[#ffd36a]/10"
            >
              Admin
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
