import { useEffect, useState, type ReactNode } from 'react';
import { ArrowUpRight, Command, Moon, Sun } from 'lucide-react';
import { AppLink } from '@/context/RouterContext';
import { useTheme } from '@/context/ThemeContext';
import { useCommand } from '@/context/CommandContext';
import { usePortfolio } from '@/context/PortfolioContext';

function useManilaClock(timeZone: string) {
  const formatNow = () => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: timeZone || 'Asia/Manila',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
    } catch {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Manila',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
    }
  };

  const [timeText, setTimeText] = useState<string>(formatNow);

  useEffect(() => {
    setTimeText(formatNow());
    const id = window.setInterval(() => {
      setTimeText(formatNow());
    }, 30_000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  return timeText;
}

export function AtelierShell({ children }: { children: ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { open: openCommand } = useCommand();
  const { profile, currentFocus } = usePortfolio();
  const localTime = useManilaClock(profile.timeZone);

  return (
    <div className="relative min-h-dvh bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3.5 focus:py-2 focus:text-xs focus:font-semibold focus:text-accent-ink"
      >
        Skip to content
      </a>

      {/* Architectural vertical rail container */}
      <div className="mx-auto min-h-dvh max-w-[1080px] border-x border-border/70">
        {/* Top utility strip */}
        <header className="sticky top-0 z-30 border-b border-border bg-canvas/90 backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <AppLink
                href="/"
                translate="no"
                className="pressable inline-flex items-center gap-2 rounded-md font-display text-sm font-semibold tracking-tight text-ink hover:text-accent"
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 rounded-full bg-accent"
                />
                <span>{profile.brand}</span>
              </AppLink>

              <span
                aria-hidden="true"
                className="hidden h-3.5 w-px bg-border sm:inline-block"
              />

              <div className="hidden items-center gap-2 text-xs text-ink-muted sm:flex">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rounded-full bg-status-live"
                />
                <span>{profile.availability}</span>
                <span aria-hidden="true" className="text-border-strong">
                  /
                </span>
                <span className="tabular-mono text-ink-secondary">
                  {localTime} PHT
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openCommand}
                aria-label="Open command palette"
                className="pressable inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
              >
                <Command className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden sm:inline">Search</span>
                <kbd
                  translate="no"
                  className="tabular-mono rounded border border-border bg-canvas px-1.5 py-0.5 text-[11px] leading-none text-ink-muted"
                >
                  ⌘&nbsp;K
                </kbd>
              </button>

              <button
                type="button"
                onClick={(e) =>
                  toggleTheme({ clientX: e.clientX, clientY: e.clientY })
                }
                aria-label={
                  theme === 'dark' ? 'Switch to Drafting Paper light mode' : 'Switch to Smoked Studio dark mode'
                }
                className="pressable inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" className="px-5 py-8 sm:px-8 sm:py-12">
          {children}
        </main>

        {/* Grounded 3-column editorial footer */}
        <footer className="border-t border-border px-5 pt-10 pb-28 sm:px-8 sm:pb-32">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <h2 className="font-display text-sm font-semibold text-ink">
                Currently Focused On
              </h2>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink-muted">
                {currentFocus.map((item) => (
                  <li key={item.title}>
                    <span className="font-medium text-ink-secondary">{item.title}</span>
                    <span> — {item.detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-display text-sm font-semibold text-ink">
                Elsewhere
              </h2>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {profile.socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-ink-secondary underline decoration-border-strong transition-colors duration-150 hover:text-accent hover:decoration-accent"
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-display text-sm font-semibold text-ink">
                Direct Contact
              </h2>
              <div className="mt-3 space-y-2 text-xs text-ink-secondary">
                <div>
                  <a
                    href={`mailto:${profile.email}`}
                    className="underline decoration-border-strong hover:text-accent hover:decoration-accent"
                  >
                    {profile.email}
                  </a>
                </div>
                <div className="tabular-mono text-ink-muted">{profile.phone}</div>
                <div className="pt-1">
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 font-medium text-ink underline decoration-border-strong hover:text-accent hover:decoration-accent"
                  >
                    <span>Download Curriculum Vitae</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-border/70 pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
            <p>© 2026 {profile.shortName}. Crafted in {profile.location}.</p>
            <p className="tabular-mono" translate="no">
              React 19 · TypeScript · Tailwind v4
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
