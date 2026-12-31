import { ArrowLeft } from 'lucide-react';
import type { AppRoute } from '../types/wishora';

interface LegalViewProps {
  tab: 'privacy' | 'terms';
  onNavigate: (route: AppRoute) => void;
}

export function LegalView({ tab, onNavigate }: LegalViewProps) {
  const tabs: { id: 'privacy' | 'terms'; label: string }[] = [
    { id: 'privacy', label: 'Privacy Policy' },
    { id: 'terms', label: 'Terms of Use' },
  ];

  return (
    <main className="mx-auto min-h-[calc(100vh-10rem)] max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <h1 className="font-display mt-5 text-3xl font-semibold text-white sm:text-4xl">
        Policies & Support
      </h1>

      <div className="mt-6 flex items-center gap-1 border-b border-white/10 pb-3">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate({ view: 'legal', tab: item.id })}
            className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === item.id
                ? 'bg-[#ffd36a]/15 text-[#ffd36a]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-300">
        {tab === 'privacy' && (
          <>
            <p>
              Wishora stores the greeting details you enter to display your personalized New Year
              2027 wish: recipient name, optional sender name, optional personal message, chosen
              theme, reveal sequence, and celebration target time.
            </p>
            <p>
              To help the site administrator understand how Wishora pages are opened across devices,
              visits log basic technical information: device type (mobile, tablet, or desktop),
              operating system, browser, screen size, language, timezone, timestamp, page path, and
              the IP address observed by our server. These logs are kept private and visible only to
              the authorized administrator.
            </p>
            <p>
              Reaction videos are strictly optional and voluntary. Wishora never records your
              camera or microphone automatically. Recording starts only if you tap “Send a Reaction
              Video,” approve your browser’s permission prompt, preview your clip (up to 15
              seconds), and press “Send Video.” Clips are stored privately outside public folders
              and can be viewed or deleted only by the authorized administrator.
            </p>
            <p>
              Public wish links expose only the greeting content and theme—never visitor IP
              addresses, reaction videos, or private admin settings.
            </p>
          </>
        )}

        {tab === 'terms' && (
          <>
            <p>
              Please keep wish messages respectful and lawful. Administrators reserve the right to
              disable public greeting links that contain abusive, harmful, or infringing content.
            </p>
            <p>
              Creating and sharing wishes on Wishora is completely free, and recipients can open
              published links without signing in.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
