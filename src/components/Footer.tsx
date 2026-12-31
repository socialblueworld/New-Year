import type { AppRoute } from '../types/wishora';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#f2c264]/20 bg-[#141e44] py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <div className="inline-flex items-center gap-2">
            <span className="font-display text-xl font-bold text-[#fffdf9]">Wishora</span>
            <span aria-hidden="true" className="text-sm text-[#f2c264]">
              ✦
            </span>
          </div>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#cfd6ea]">
            Personalized New Year 2027 digital wishes with festive music, fireworks, photo memories,
            and QR sharing. Free to create with no account needed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#d7ddf0]">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'create' })}
            className="whitespace-nowrap transition-colors hover:text-[#f2c264]"
          >
            Create Wish
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'legal', tab: 'privacy' })}
            className="whitespace-nowrap transition-colors hover:text-[#f2c264]"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'legal', tab: 'terms' })}
            className="whitespace-nowrap transition-colors hover:text-[#f2c264]"
          >
            Terms
          </button>
          <span className="whitespace-nowrap text-[#9ca8c7]">© 2026–2027 Wishora</span>
        </div>
      </div>
    </footer>
  );
}
