import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Award, Command, FlaskConical, FolderGit2, Home, Moon, Sun } from 'lucide-react';
import { AppLink, useRouter } from '@/context/RouterContext';
import { useTheme } from '@/context/ThemeContext';
import { useCommand } from '@/context/CommandContext';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
  {
    href: '/projects',
    label: 'Work',
    icon: FolderGit2,
    match: (p: string) => p.startsWith('/projects'),
  },
  {
    href: '/lab',
    label: 'Lab',
    icon: FlaskConical,
    match: (p: string) => p.startsWith('/lab'),
  },
  {
    href: '/certificates',
    label: 'Certs',
    icon: Award,
    match: (p: string) => p.startsWith('/certificates'),
  },
] as const;

export function BottomDock() {
  const { pathname } = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { open: openCommand } = useCommand();

  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [clip, setClip] = useState<{ left: number; right: number; visible: boolean }>({
    left: 0,
    right: 100,
    visible: false,
  });

  const activeIdx = NAV_ITEMS.findIndex((item) => item.match(pathname));

  const measureActivePill = useCallback(() => {
    const track = trackRef.current;
    if (!track || activeIdx < 0) {
      setClip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const activeEl = itemRefs.current[activeIdx];
    const totalWidth = track.offsetWidth;
    if (!activeEl || totalWidth === 0) return;

    const leftPct = Math.max(0, (activeEl.offsetLeft / totalWidth) * 100);
    const rightPct = Math.max(
      0,
      100 - ((activeEl.offsetLeft + activeEl.offsetWidth) / totalWidth) * 100
    );

    setClip({
      left: leftPct,
      right: rightPct,
      visible: true,
    });
  }, [activeIdx]);

  useLayoutEffect(() => {
    measureActivePill();
  }, [measureActivePill]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const observer = new ResizeObserver(() => {
      measureActivePill();
    });
    observer.observe(track);

    let cancelled = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) measureActivePill();
      });
    }

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [measureActivePill]);

  return (
    <nav
      aria-label="Primary navigation"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4"
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-border-strong bg-surface/92 p-1.5 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.28)]">
        {/* Dual-layer clip-path track for gliding active pill */}
        <div ref={trackRef} className="relative flex items-center gap-1">
          {NAV_ITEMS.map((item, idx) => {
            const active = idx === activeIdx;
            const Icon = item.icon;
            return (
              <AppLink
                key={item.href}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className="dock-tab pressable relative z-10 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-ink-secondary hover:bg-surface-raised/70 hover:text-ink"
              >
                <Icon
                  className="dock-tab-icon h-3.5 w-3.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">{item.label}</span>
              </AppLink>
            );
          })}

          <div
            aria-hidden="true"
            style={{
              opacity: clip.visible ? 1 : 0,
              clipPath: `inset(0px ${clip.right.toFixed(2)}% 0px ${clip.left.toFixed(2)}% round 12px)`,
            }}
            className="dock-pill-overlay pointer-events-none absolute inset-0 z-20 flex items-center gap-1 bg-accent"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <span
                  key={item.href}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-accent-ink"
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span className="hidden sm:inline">{item.label}</span>
                </span>
              );
            })}
          </div>
        </div>

        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />

        <button
          type="button"
          onClick={openCommand}
          aria-label="Open command palette"
          className="dock-tab pressable inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-ink-secondary hover:bg-surface-raised hover:text-ink"
        >
          <Command
            className="dock-tab-icon h-3.5 w-3.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="tabular-mono hidden md:inline" translate="no">
            ⌘&nbsp;K
          </span>
        </button>

        <button
          type="button"
          onClick={(e) => toggleTheme({ clientX: e.clientX, clientY: e.clientY })}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="dock-tab pressable inline-flex items-center justify-center rounded-xl px-2.5 py-2 text-ink-secondary hover:bg-surface-raised hover:text-ink"
        >
          {theme === 'dark' ? (
            <Sun
              className="dock-tab-icon h-3.5 w-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : (
            <Moon
              className="dock-tab-icon h-3.5 w-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          )}
        </button>
      </div>
    </nav>
  );
}
