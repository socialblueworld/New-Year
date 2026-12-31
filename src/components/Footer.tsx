import type { AppRoute } from '../types/wishora';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#060612] py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <span className="font-display gold-foil-text text-lg font-semibold">Wishora</span>
          <p className="mt-1.5 text-xs text-slate-400">
            Personalized New Year 2027 digital wishes · Free to create and share
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'create' })}
            className="whitespace-nowrap transition-colors hover:text-white"
          >
            Create Wish
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'legal', tab: 'privacy' })}
            className="whitespace-nowrap transition-colors hover:text-white"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'legal', tab: 'terms' })}
            className="whitespace-nowrap transition-colors hover:text-white"
          >
            Terms
          </button>
          <span className="whitespace-nowrap text-slate-500">© 2026–2027 Wishora</span>
        </div>
      </div>
    </footer>
  );
}
