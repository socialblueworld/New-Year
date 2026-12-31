import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Camera,
  Check,
  Copy,
  Database,
  ExternalLink,
  Eye,
  Heart,
  Info,
  Lock,
  LogOut,
  Menu,
  Palette,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { getGiftBoxItemMeta } from '../catalog/giftItems';
import { getRevealStepMeta, normalizeRevealSteps } from '../catalog/revealSteps';
import { formatTargetSummary } from '../lib/countdown';
import { wishoraStore } from '../lib/store';
import type { AppRoute, ServerConfig, Wish, WishTheme } from '../types/wishora';
import { AdminInformationSection } from './AdminInformationSection';
import { AdminReactionsSection } from './AdminReactionsSection';

interface AdminDashboardProps {
  wishes: Wish[];
  themes: WishTheme[];
  serverConfig: ServerConfig;
  onDataChanged: () => void;
  onNavigate: (route: AppRoute) => void;
}

type AdminSection = 'overview' | 'wishes' | 'reactions' | 'information' | 'themes' | 'schema' | 'settings';
type DateRange = '7d' | '30d' | 'all';

const POSTGRES_REFERENCE_SCHEMA = `-- Wishora PostgreSQL Reference Schema (Cloud SQL / Supabase ready)
CREATE TABLE themes (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  accent_hex TEXT NOT NULL,
  secondary_hex TEXT NOT NULL,
  effect_type TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE wishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unique_slug TEXT UNIQUE NOT NULL,
  recipient_name TEXT NOT NULL,
  sender_name TEXT,
  personal_message TEXT CHECK (char_length(personal_message) <= 200),
  selected_theme_id TEXT NOT NULL REFERENCES themes(id),
  reveal_steps JSONB NOT NULL DEFAULT '["envelope","balloons_lanterns","winter_snowglobe"]',
  ambient_music BOOLEAN NOT NULL DEFAULT TRUE,
  celebration_target_mode TEXT NOT NULL DEFAULT 'local_midnight' CHECK (celebration_target_mode IN ('local_midnight', 'custom')),
  celebration_target_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('published', 'disabled')),
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at TIMESTAMPTZ
);

CREATE TABLE visitor_logs (
  id TEXT PRIMARY KEY,
  wish_slug TEXT NOT NULL DEFAULT '',
  recipient_name TEXT NOT NULL DEFAULT '',
  page_path TEXT NOT NULL,
  ip_address TEXT NOT NULL,
  device_type TEXT NOT NULL CHECK (device_type IN ('Mobile', 'Tablet', 'Desktop')),
  os TEXT NOT NULL,
  browser TEXT NOT NULL,
  screen_size TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT '',
  timezone TEXT NOT NULL DEFAULT '',
  visited_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE reaction_videos (
  id TEXT PRIMARY KEY,
  visit_id TEXT REFERENCES visitor_logs(id) ON DELETE SET NULL,
  wish_slug TEXT NOT NULL,
  sender_name TEXT NOT NULL DEFAULT '',
  recipient_name TEXT NOT NULL DEFAULT '',
  ip_address TEXT NOT NULL,
  device_type TEXT NOT NULL CHECK (device_type IN ('Mobile', 'Tablet', 'Desktop')),
  os TEXT NOT NULL,
  browser TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds BETWEEN 1 AND 15),
  mime_type TEXT NOT NULL CHECK (mime_type IN ('video/webm', 'video/mp4')),
  file_size_bytes INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE reaction_images (
  id TEXT PRIMARY KEY,
  visit_id TEXT REFERENCES visitor_logs(id) ON DELETE SET NULL,
  wish_slug TEXT NOT NULL,
  sender_name TEXT NOT NULL DEFAULT '',
  recipient_name TEXT NOT NULL DEFAULT '',
  image_data_url TEXT NOT NULL,
  ip_address TEXT NOT NULL,
  device_type TEXT NOT NULL CHECK (device_type IN ('Mobile', 'Tablet', 'Desktop')),
  os TEXT NOT NULL,
  browser TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`;

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function statusTextClass(status: Wish['status']): string {
  return status === 'published' ? 'text-emerald-400' : 'text-red-400';
}

function statusLabel(status: Wish['status']): string {
  return status === 'published' ? 'Published' : 'Disabled';
}

export function AdminDashboard({
  wishes,
  themes,
  serverConfig,
  onDataChanged,
  onNavigate,
}: AdminDashboardProps) {
  const [hasLocalCred, setHasLocalCred] = useState(() => wishoraStore.hasLocalAdminCredential());
  const [authenticated, setAuthenticated] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [section, setSection] = useState<AdminSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>('30d');
  const [searchQuery, setSearchQuery] = useState('');
  const [wishFilter, setWishFilter] = useState<'all' | Wish['status']>('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedSchema, setCopiedSchema] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const value = passcodeInput.trim();
    if (value.length < 4) {
      setAuthError('Please enter a passcode of at least 4 characters.');
      return;
    }

    setAuthBusy(true);
    try {
      if (serverConfig.adminPasscodeConfigured) {
        const res = await fetch('/api/admin/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: value }),
        });
        if (!res.ok) {
          setAuthError('Invalid admin passcode.');
          return;
        }
        setAuthenticated(true);
        setPasscodeInput('');
        return;
      }

      if (!hasLocalCred) {
        if (value !== confirmInput.trim()) {
          setAuthError('Passcodes do not match.');
          return;
        }
        await wishoraStore.setupLocalAdminPassword(value);
        setHasLocalCred(true);
        setAuthenticated(true);
        setPasscodeInput('');
        setConfirmInput('');
        return;
      }

      const ok = await wishoraStore.verifyLocalAdminPassword(value);
      if (!ok) {
        setAuthError('Incorrect passcode. Try again.');
        return;
      }
      setAuthenticated(true);
      setPasscodeInput('');
    } finally {
      setAuthBusy(false);
    }
  };

  const rangeCutoffMs = useMemo(() => {
    if (dateRange === '7d') return Date.now() - 7 * 86_400_000;
    if (dateRange === '30d') return Date.now() - 30 * 86_400_000;
    return 0;
  }, [dateRange]);

  const rangedWishes = useMemo(
    () => wishes.filter((w) => new Date(w.createdAt).getTime() >= rangeCutoffMs),
    [wishes, rangeCutoffMs]
  );

  const stats = useMemo(
    () => ({
      totalWishes: rangedWishes.length,
      publishedWishes: rangedWishes.filter((w) => w.status === 'published').length,
      disabledWishes: rangedWishes.filter((w) => w.status === 'disabled').length,
      totalViews: rangedWishes.reduce((sum, w) => sum + w.viewCount, 0),
      activeThemes: themes.filter((t) => t.isActive).length,
    }),
    [rangedWishes, themes]
  );

  const chartSeries = useMemo(() => {
    const buckets = dateRange === '7d' ? 7 : 6;
    const spanDays = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 42;
    const stepMs = (spanDays / buckets) * 86_400_000;
    const now = Date.now();
    const out: { label: string; count: number }[] = [];

    for (let i = buckets - 1; i >= 0; i--) {
      const end = now - i * stepMs;
      const start = end - stepMs;
      const count = wishes.filter((w) => {
        const t = new Date(w.createdAt).getTime();
        return t > start && t <= end;
      }).length;
      const d = new Date(end);
      const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      out.push({ label, count });
    }
    return out;
  }, [wishes, dateRange]);

  const filteredWishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wishes.filter((w) => {
      if (wishFilter !== 'all' && w.status !== wishFilter) return false;
      if (!q) return true;
      return (
        w.recipientName.toLowerCase().includes(q) ||
        (w.senderName ?? '').toLowerCase().includes(q) ||
        w.uniqueSlug.toLowerCase().includes(q)
      );
    });
  }, [wishes, searchQuery, wishFilter]);

  const themeMap = useMemo(() => new Map(themes.map((t) => [t.id, t])), [themes]);

  if (!authenticated) {
    const isFirstRun = !serverConfig.adminPasscodeConfigured && !hasLocalCred;
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#080817] px-4 py-16">
        <div className="hairline-panel w-full max-w-md rounded-2xl p-7 sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#ffd36a]/30 bg-[#ffd36a]/10 text-[#ffd36a]">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="font-display mt-5 text-2xl font-semibold text-white">
            {isFirstRun ? 'Claim Admin Access' : 'Wishora Admin Sign In'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            {serverConfig.adminPasscodeConfigured
              ? 'Enter your configured server ADMIN_PASSCODE to open the management console.'
              : isFirstRun
                ? 'Set a local admin passcode for this MVP preview. It is stored as a salted hash—never in plain text.'
                : 'Enter your local admin passcode to manage wishes and theme controls.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-medium text-slate-300">
                {isFirstRun ? 'Create Passcode' : 'Admin Passcode'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                autoComplete={isFirstRun ? 'new-password' : 'current-password'}
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  setAuthError('');
                }}
                placeholder="Enter passcode"
                className="mt-1.5 block w-full rounded-xl border border-white/15 bg-[#080817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#ffd36a] focus:outline-none focus:ring-2 focus:ring-[#ffd36a]/30"
              />
            </div>

            {isFirstRun && (
              <div>
                <label
                  htmlFor="admin-passcode-confirm"
                  className="block text-xs font-medium text-slate-300"
                >
                  Confirm Passcode
                </label>
                <input
                  id="admin-passcode-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmInput}
                  onChange={(e) => {
                    setConfirmInput(e.target.value);
                    setAuthError('');
                  }}
                  placeholder="Re-enter passcode"
                  className="mt-1.5 block w-full rounded-xl border border-white/15 bg-[#080817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#ffd36a] focus:outline-none focus:ring-2 focus:ring-[#ffd36a]/30"
                />
              </div>
            )}

            {authError && <p className="text-xs text-red-400">{authError}</p>}

            <button
              type="submit"
              disabled={authBusy}
              className="gold-button flex min-h-11 w-full items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold disabled:opacity-60"
            >
              {authBusy ? 'Checking…' : isFirstRun ? 'Set Passcode & Enter' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-xs text-slate-500">
            For production deployments, set{' '}
            <span className="font-mono-tabular text-slate-400">ADMIN_PASSCODE</span> in server
            environment secrets.
          </p>
        </div>
      </main>
    );
  }

  const navItems: { id: AdminSection; label: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'wishes', label: 'Wishes', icon: Heart },
    { id: 'reactions', label: 'Reactions', icon: Camera },
    { id: 'information', label: 'Information', icon: Info },
    { id: 'themes', label: 'Themes', icon: Palette },
    { id: 'schema', label: 'Database Schema', icon: Database },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const maxChart = Math.max(2, ...chartSeries.map((c) => c.count));
  const chartW = 640;
  const chartH = 190;
  const padX = 28;
  const padY = 20;
  const points = chartSeries.map((item, idx) => {
    const x =
      padX + (chartSeries.length === 1 ? 0 : (idx / (chartSeries.length - 1)) * (chartW - padX * 2));
    const y = chartH - padY - (item.count / maxChart) * (chartH - padY * 2);
    return { ...item, x, y };
  });
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${chartH - padY} L ${points[0].x} ${chartH - padY} Z`
      : '';

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-[#080817]">
      {/* Desktop Sidebar (240px) */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-white/10 bg-[#0b0e24] p-4 lg:flex">
        <div className="px-3 pb-4 pt-1">
          <p className="font-display text-lg font-semibold text-white">Wishora Admin</p>
          <p className="mt-0.5 text-xs text-slate-400">Demo mode · Local data</p>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#ffd36a]/15 text-[#ffd36a]'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setAuthenticated(false)}
          className="mt-4 flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-400 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-200 lg:hidden"
              aria-label="Toggle admin menu"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div>
              <p className="text-xs text-slate-400">
                Admin / {navItems.find((i) => i.id === section)?.label}
              </p>
              <h1 className="font-display text-2xl font-semibold text-white">
                {navItems.find((i) => i.id === section)?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {section === 'overview' && (
              <div className="flex items-center rounded-lg border border-white/10 bg-[#10152f] p-0.5 text-xs">
                {(['7d', '30d', 'all'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setDateRange(r)}
                    className={`rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                      dateRange === r
                        ? 'bg-[#ffd36a] text-[#080817]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {r === 'all' ? 'All' : r.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <nav className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#0b0e24] p-2 lg:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                    section === item.id
                      ? 'bg-[#ffd36a]/15 text-[#ffd36a]'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* OVERVIEW */}
        {section === 'overview' && (
          <div className="space-y-6">
            <div className="rounded-xl border border-amber-400/20 bg-amber-500/[0.06] px-4 py-3 text-xs text-amber-100">
              Showing local demo data stored in your browser. Wishes you create and moderation
              changes you make here update these numbers live.
            </div>

            {/* Single-elevation 5-metric strip */}
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 xl:grid-cols-5">
              <div className="bg-[#0e132b] p-5">
                <p className="text-xs text-slate-400">Total Wishes</p>
                <p className="font-mono-tabular mt-2 text-2xl font-semibold text-white">
                  {stats.totalWishes}
                </p>
              </div>
              <div className="bg-[#0e132b] p-5">
                <p className="text-xs text-slate-400">Published Wishes</p>
                <p className="font-mono-tabular mt-2 text-2xl font-semibold text-emerald-400">
                  {stats.publishedWishes}
                </p>
              </div>
              <div className="bg-[#0e132b] p-5">
                <p className="text-xs text-slate-400">Total Views</p>
                <p className="font-mono-tabular mt-2 text-2xl font-semibold text-[#ffd36a]">
                  {stats.totalViews}
                </p>
              </div>
              <div className="bg-[#0e132b] p-5">
                <p className="text-xs text-slate-400">Disabled Wishes</p>
                <p className="font-mono-tabular mt-2 text-2xl font-semibold text-red-400">
                  {stats.disabledWishes}
                </p>
              </div>
              <div className="col-span-2 bg-[#0e132b] p-5 xl:col-span-1">
                <p className="text-xs text-slate-400">Active Themes</p>
                <p className="font-mono-tabular mt-2 text-2xl font-semibold text-white">
                  {stats.activeThemes}
                </p>
              </div>
            </div>

            {/* Trend Chart */}
            <section className="rounded-xl border border-white/10 bg-[#0e132b] p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Wishes Overview
                  </h2>
                  <p className="text-xs text-slate-400">
                    Created wishes grouped across the selected period
                  </p>
                </div>
                <span className="font-mono-tabular text-xs text-slate-400">
                  {rangedWishes.length} total
                </span>
              </div>

              <div className="mt-5 w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="h-48 w-full min-w-[420px]"
                  role="img"
                  aria-label="Wishes created over time line chart"
                >
                  <defs>
                    <linearGradient id="wishoraAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b35ff" stopOpacity="0.38" />
                      <stop offset="100%" stopColor="#8b35ff" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {[0, 0.5, 1].map((frac) => {
                    const y = chartH - padY - frac * (chartH - padY * 2);
                    return (
                      <line
                        key={frac}
                        x1={padX}
                        y1={y}
                        x2={chartW - padX}
                        y2={y}
                        stroke="rgba(255,255,255,0.08)"
                        strokeDasharray="3 4"
                      />
                    );
                  })}
                  <path d={areaPath} fill="url(#wishoraAreaGrad)" />
                  <path d={linePath} fill="none" stroke="#ffd36a" strokeWidth="2.2" />
                  {points.map((p) => (
                    <g key={p.label}>
                      <circle cx={p.x} cy={p.y} r="3.5" fill="#ffd36a" />
                      <text
                        x={p.x}
                        y={chartH - 4}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="10"
                      >
                        {p.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </section>

            {/* Recent Wishes Table */}
            <section className="rounded-xl border border-white/10 bg-[#0e132b]">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <h2 className="font-display text-lg font-semibold text-white">Recent Wishes</h2>
                <button
                  type="button"
                  onClick={() => setSection('wishes')}
                  className="text-xs font-semibold text-[#ffd36a] hover:underline"
                >
                  View all →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs text-slate-400">
                      <th className="px-5 py-3 font-medium">Recipient</th>
                      <th className="px-5 py-3 font-medium">Sender</th>
                      <th className="px-5 py-3 font-medium">Theme</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 text-right font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {wishes.slice(0, 5).map((wish) => {
                      const theme = themeMap.get(wish.themeId);
                      return (
                        <tr key={wish.id} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-3 font-medium text-white">
                            {wish.recipientName}
                          </td>
                          <td className="px-5 py-3 text-slate-300">{wish.senderName || '—'}</td>
                          <td className="px-5 py-3 text-slate-300">{theme?.name ?? 'Unknown'}</td>
                          <td
                            className={`px-5 py-3 text-xs font-semibold ${statusTextClass(
                              wish.status
                            )}`}
                          >
                            {statusLabel(wish.status)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono-tabular text-xs text-slate-400">
                            {formatShortDate(wish.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* WISHES MANAGEMENT */}
        {section === 'wishes' && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search recipient, sender, or slug..."
                  className="block w-full rounded-lg border border-white/15 bg-[#0e132b] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[#ffd36a] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#0e132b] p-0.5 text-xs">
                {(['all', 'published', 'disabled'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setWishFilter(status)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 font-medium transition-colors ${
                      wishFilter === status
                        ? 'bg-[#ffd36a] text-[#080817]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {status === 'all' ? 'All' : statusLabel(status)}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0e132b]">
              {filteredWishes.length === 0 ? (
                <div className="px-6 py-12 text-center text-sm text-slate-400">
                  No wishes match the current search or filter.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-xs text-slate-400">
                        <th className="px-4 py-3 font-medium">Recipient</th>
                        <th className="px-4 py-3 font-medium">Sender</th>
                        <th className="px-4 py-3 font-medium">Slug</th>
                        <th className="px-4 py-3 font-medium">Theme</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 text-right font-medium">Views</th>
                        <th className="px-4 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {filteredWishes.map((wish) => {
                        const theme = themeMap.get(wish.themeId);
                        return (
                          <tr key={wish.id} className="hover:bg-white/[0.02]">
                            <td className="px-4 py-3 font-medium text-white">
                              {wish.recipientName}
                            </td>
                            <td className="px-4 py-3 text-slate-300">{wish.senderName || '—'}</td>
                            <td className="px-4 py-3 font-mono-tabular text-xs text-slate-400">
                              {wish.uniqueSlug}
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-300">
                              <div>{theme?.name ?? 'Unknown'}</div>
                              <div className="mt-0.5 text-[11px] text-slate-500">
                                {normalizeRevealSteps(wish.revealSteps)
                                  .map((s) => getRevealStepMeta(s).shortLabel)
                                  .join(' → ')}{' '}
                                · Gift: {getGiftBoxItemMeta(wish.giftBoxItem).shortLabel} ·{' '}
                                {wish.ambientMusic ? 'Chimes On' : 'Chimes Off'}
                              </div>
                              {wish.celebrationTarget?.mode === 'custom' && (
                                <div className="mt-0.5 text-[11px] text-[#ffd36a]/80">
                                  Target: {formatTargetSummary(wish.celebrationTarget)}
                                </div>
                              )}
                            </td>
                            <td
                              className={`px-4 py-3 text-xs font-semibold ${statusTextClass(
                                wish.status
                              )}`}
                            >
                              {statusLabel(wish.status)}
                            </td>
                            <td className="px-4 py-3 text-right font-mono-tabular text-xs text-slate-300">
                              {wish.viewCount}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {wish.status === 'published' && (
                                  <button
                                    type="button"
                                    title="Open public wish"
                                    onClick={() =>
                                      onNavigate({ view: 'wish', slug: wish.uniqueSlug })
                                    }
                                    className="rounded-md border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => {
                                    wishoraStore.setWishStatus(
                                      wish.id,
                                      wish.status === 'disabled' ? 'published' : 'disabled'
                                    );
                                    onDataChanged();
                                  }}
                                  className="rounded-md border border-white/10 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
                                >
                                  {wish.status === 'disabled' ? 'Enable' : 'Disable'}
                                </button>

                                {pendingDeleteId === wish.id ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      wishoraStore.deleteWish(wish.id);
                                      setPendingDeleteId(null);
                                      onDataChanged();
                                    }}
                                    className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-500"
                                  >
                                    Confirm
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    title="Delete wish"
                                    onClick={() => setPendingDeleteId(wish.id)}
                                    className="rounded-md border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/15"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* REACTIONS (Image & Video Reaction Gallery) */}
        {section === 'reactions' && (
          <AdminReactionsSection wishes={wishes} onNavigate={onNavigate} />
        )}

        {/* INFORMATION (Visitor Logs & Opt-In Reaction Videos) */}
        {section === 'information' && (
          <AdminInformationSection onOpenReactions={() => setSection('reactions')} />
        )}

        {/* THEMES MANAGER */}
        {section === 'themes' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-400">
              Enable, disable, or reorder themes. Changes take effect immediately in the public
              theme gallery and wish creator (at least one theme remains active).
            </p>
            <div className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[#0e132b]">
              {themes.map((theme, idx) => (
                <div
                  key={theme.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="h-14 w-20 shrink-0 rounded-lg border border-white/15"
                      style={{ background: theme.bgGradient }}
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-semibold text-white">
                          {theme.name}
                        </h3>
                        <span
                          className={`text-xs font-semibold ${
                            theme.isActive ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        >
                          · {theme.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{theme.description}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        wishoraStore.moveThemeOrder(theme.id, 'up');
                        onDataChanged();
                      }}
                      aria-label={`Move ${theme.name} up`}
                      className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10 disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === themes.length - 1}
                      onClick={() => {
                        wishoraStore.moveThemeOrder(theme.id, 'down');
                        onDataChanged();
                      }}
                      aria-label={`Move ${theme.name} down`}
                      className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10 disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        wishoraStore.toggleThemeActive(theme.id);
                        onDataChanged();
                      }}
                      className={`min-w-[90px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        theme.isActive
                          ? 'border-white/15 text-slate-200 hover:bg-white/10'
                          : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                      }`}
                    >
                      {theme.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DATABASE SCHEMA */}
        {section === 'schema' && (
          <section className="rounded-xl border border-white/10 bg-[#0e132b] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  PostgreSQL Reference Schema
                </h2>
                <p className="text-xs text-slate-400">
                  Ready whenever you decide to migrate from local browser storage to a hosted
                  database.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(POSTGRES_REFERENCE_SCHEMA).catch(() => {});
                  setCopiedSchema(true);
                  window.setTimeout(() => setCopiedSchema(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
              >
                {copiedSchema ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedSchema ? 'Copied SQL' : 'Copy SQL'}</span>
              </button>
            </div>
            <pre className="mt-4 max-h-96 overflow-auto rounded-lg border border-white/10 bg-[#080817] p-4 font-mono-tabular text-xs leading-relaxed text-slate-300">
              {POSTGRES_REFERENCE_SCHEMA}
            </pre>
          </section>
        )}

        {/* SETTINGS */}
        {section === 'settings' && (
          <div className="max-w-xl space-y-6">
            <section className="rounded-xl border border-white/10 bg-[#0e132b] p-6">
              <h2 className="font-display text-lg font-semibold text-white">Reset Demo Data</h2>
              <p className="mt-2 text-sm text-slate-400">
                Restore the original sample wishes and theme ordering in browser storage. Your admin
                passcode remains unchanged.
              </p>
              <div className="mt-5 flex items-center gap-3">
                {confirmReset ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        wishoraStore.resetDemoData();
                        setConfirmReset(false);
                        onDataChanged();
                      }}
                      className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
                    >
                      Yes, Reset Data
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset to Default Seed</span>
                  </button>
                )}
              </div>
            </section>

            <section className="rounded-xl border border-white/10 bg-[#0e132b] p-6">
              <h2 className="font-display text-lg font-semibold text-white">Quick Preview Link</h2>
              <p className="mt-2 text-sm text-slate-400">
                Verify the recipient experience without signing out of the admin session.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'wish', slug: 'ny2027-PriyaDemo' })}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#ffd36a]/40 bg-[#ffd36a]/10 px-4 py-2 text-xs font-semibold text-[#ffd36a] hover:bg-[#ffd36a]/20"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Open Demo Wish Page</span>
              </button>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
