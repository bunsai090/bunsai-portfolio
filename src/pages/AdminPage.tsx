import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  ArrowUpRight,
  Database,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppLink, useRouter } from '@/context/RouterContext';
import { usePortfolio } from '@/context/PortfolioContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { ProfileEditor } from '@/components/admin/ProfileEditor';
import { ProjectsEditor } from '@/components/admin/ProjectsEditor';
import { ExperienceEditor } from '@/components/admin/ExperienceEditor';
import { SkillsEditor } from '@/components/admin/SkillsEditor';
import { CertificatesEditor } from '@/components/admin/CertificatesEditor';

type AdminTab = 'profile' | 'projects' | 'experience' | 'skills' | 'certificates';

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: 'profile', label: 'Profile & Bio' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Tech Stack' },
  { id: 'certificates', label: 'Certificates' },
];

export function AdminPage() {
  const { getQueryParam, setQueryParam } = useRouter();
  const { hasDatabaseData, refresh, seedDefaultsToSupabase } = usePortfolio();

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [seeding, setSeeding] = useState(false);
  const [confirmSeed, setConfirmSeed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const rawTab = getQueryParam('tab');
  const activeTab: AdminTab =
    rawTab === 'projects' ||
    rawTab === 'experience' ||
    rawTab === 'skills' ||
    rawTab === 'certificates'
      ? rawTab
      : 'profile';

  const tabTrackRef = useRef<HTMLDivElement>(null);
  const tabBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [tabClip, setTabClip] = useState({ left: 0, right: 80 });

  const activeTabIndex = TABS.findIndex((t) => t.id === activeTab);

  const measureAdminTabPill = useCallback(() => {
    const track = tabTrackRef.current;
    const btn = tabBtnRefs.current[activeTabIndex];
    if (!track || !btn || track.offsetWidth === 0) return;

    const total = track.offsetWidth;
    setTabClip({
      left: Math.max(0, (btn.offsetLeft / total) * 100),
      right: Math.max(0, 100 - ((btn.offsetLeft + btn.offsetWidth) / total) * 100),
    });
  }, [activeTabIndex]);

  useLayoutEffect(() => {
    measureAdminTabPill();
  }, [measureAdminTabPill, session]);

  useEffect(() => {
    const track = tabTrackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(() => {
      measureAdminTabPill();
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, [measureAdminTabPill, session]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError(null);
    setSigningIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError(error.message);
      } else {
        toast.success('Signed in to Portfolio Console');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    toast.success('Signed out');
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedDefaultsToSupabase();
      setConfirmSeed(false);
      toast.success('Default portfolio data seeded to Supabase');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to seed data.');
    } finally {
      setSeeding(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refresh();
      toast.success('Synced with Supabase');
    } finally {
      setRefreshing(false);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 py-4">
        <AppLink
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Back to Portfolio</span>
        </AppLink>

        <section className="atelier-card p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-accent">
            <Database className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-ink">
              Connect Supabase to Enable the Console
            </h1>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Environment variables <code className="tabular-mono text-ink">VITE_SUPABASE_URL</code> and{' '}
            <code className="tabular-mono text-ink">VITE_SUPABASE_ANON_KEY</code> are not set yet. Follow these steps to activate live editing:
          </p>

          <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-xs leading-relaxed text-ink-secondary">
            <li>
              Run <code className="tabular-mono text-ink">supabase/schema.sql</code> inside your Supabase project SQL Editor.
            </li>
            <li>
              Create your admin login under <strong>Authentication → Users</strong> in Supabase (and turn off public signups).
            </li>
            <li>
              Copy <code className="tabular-mono text-ink">.env.example</code> to{' '}
              <code className="tabular-mono text-ink">.env</code> and fill in your Supabase URL and Anon Key.
            </li>
            <li>
              Restart <code className="tabular-mono text-ink">npm run dev</code>, return to{' '}
              <code className="tabular-mono text-ink">/admin</code>, sign in, and click <strong>Seed Default Data</strong>.
            </li>
          </ol>
        </section>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-xs text-ink-muted">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-accent" strokeWidth={1.75} aria-hidden="true" />
        <span>Checking console session…</span>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-md space-y-6 py-6">
        <AppLink
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Back to Portfolio</span>
        </AppLink>

        <section className="atelier-card p-6 sm:p-7">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-accent" strokeWidth={1.75} aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-ink">
              Portfolio Console
            </h1>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
            Sign in with your Supabase admin account to edit profile details, projects, timeline entries, stack, and certificates.
          </p>

          <form onSubmit={handleSignIn} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-ink-secondary">
                Admin Email
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com…"
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-ink-secondary">
                Password
              </label>
              <input
                id="admin-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password…"
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            {authError && (
              <p role="alert" className="text-xs text-accent">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="pressable inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-accent-ink hover:opacity-95 disabled:opacity-60"
            >
              {signingIn && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{signingIn ? 'Signing in…' : 'Sign In'}</span>
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <AppLink
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>View Live Portfolio</span>
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
          </AppLink>

          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">
            Portfolio Console
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
            <span className="tabular-mono text-ink-secondary">{session.user.email}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  hasDatabaseData ? 'bg-status-live' : 'bg-accent'
                }`}
              />
              <span>
                {hasDatabaseData
                  ? 'Reading live data from Supabase'
                  : 'Database empty — showing local defaults'}
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!hasDatabaseData ? (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="pressable inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink hover:opacity-95 disabled:opacity-60"
            >
              {seeding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Database className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{seeding ? 'Seeding…' : 'Seed Default Data'}</span>
            </button>
          ) : confirmSeed ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="pressable rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-accent-ink"
              >
                {seeding ? 'Seeding…' : 'Confirm overwrite'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmSeed(false)}
                className="pressable rounded-xl border border-border bg-surface px-2.5 py-2 text-xs text-ink-muted"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmSeed(true)}
              className="pressable inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
            >
              <Database className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
              <span>Reset to Defaults</span>
            </button>
          )}

          <button
            type="button"
            disabled={refreshing}
            onClick={handleRefresh}
            aria-label="Refresh data from Supabase"
            className="pressable inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="pressable inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Console Section Tabs with gliding clip-path indicator */}
      <div className="overflow-x-auto pb-1">
        <div
          ref={tabTrackRef}
          role="tablist"
          aria-label="Portfolio CMS sections"
          className="relative inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1"
        >
          {TABS.map((tab, idx) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabBtnRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() =>
                  setQueryParam('tab', tab.id === 'profile' ? null : tab.id)
                }
                className="pressable relative z-10 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                {tab.label}
              </button>
            );
          })}

          <div
            aria-hidden="true"
            style={{
              clipPath: `inset(4px ${tabClip.right.toFixed(2)}% 4px ${tabClip.left.toFixed(2)}% round 9999px)`,
            }}
            className="dock-pill-overlay pointer-events-none absolute inset-0 z-20 inline-flex items-center gap-1 bg-accent p-1"
          >
            {TABS.map((tab) => (
              <span
                key={tab.id}
                className="whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium text-accent-ink"
              >
                {tab.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div key={activeTab} className="route-enter">
        {activeTab === 'profile' && <ProfileEditor />}
        {activeTab === 'projects' && <ProjectsEditor />}
        {activeTab === 'experience' && <ExperienceEditor />}
        {activeTab === 'skills' && <SkillsEditor />}
        {activeTab === 'certificates' && <CertificatesEditor />}
      </div>
    </div>
  );
}
