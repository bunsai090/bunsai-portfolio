import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AwardIcon,
  CloseIcon,
  CopyIcon,
  FileTextIcon,
  GithubBrandIcon,
  HomeIcon,
  LabIcon,
  LinkedinBrandIcon,
  MailIcon,
  MoonIcon,
  QrCodeIcon,
  SearchIcon,
  SlidersIcon,
  SunIcon,
  WorkIcon,
  type SolarIcon,
} from '@/components/icons/SolarIcons';
import { toast } from 'sonner';
import { useCommand } from '@/context/CommandContext';
import { useRouter } from '@/context/RouterContext';
import { useTheme } from '@/context/ThemeContext';
import { usePortfolio } from '@/context/PortfolioContext';
import { LAB_ITEMS } from '@/data/labItems';

interface CommandAction {
  id: string;
  group: string;
  label: string;
  hint?: string;
  keywords: string;
  icon: SolarIcon;
  run: () => void;
}

export function CommandPalette() {
  const { isOpen, close, openPass } = useCommand();
  const { navigate } = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { profile, projects, certificates } = usePortfolio();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<CommandAction[]>(() => {
    const githubUrl =
      profile.socials.find((s) => s.label.toLowerCase() === 'github')?.href ??
      'https://github.com/bunsai090';
    const linkedinUrl =
      profile.socials.find((s) => s.label.toLowerCase() === 'linkedin')?.href ??
      'https://www.linkedin.com/in/saporno-john-christian-r-885568399/';

    const base: CommandAction[] = [
      {
        id: 'nav-home',
        group: 'Navigation',
        label: 'Go to Overview',
        hint: '/',
        keywords: 'home overview hero about',
        icon: HomeIcon,
        run: () => navigate('/'),
      },
      {
        id: 'nav-projects',
        group: 'Navigation',
        label: `View All ${projects.length} Projects`,
        hint: '/projects',
        keywords: 'projects work assetlink attendance axztech',
        icon: WorkIcon,
        run: () => navigate('/projects'),
      },
      {
        id: 'nav-lab',
        group: 'Navigation',
        label: 'Open Craft Lab',
        hint: '/lab',
        keywords: 'lab components experiments interactive primitives',
        icon: LabIcon,
        run: () => navigate('/lab'),
      },
      {
        id: 'nav-certs',
        group: 'Navigation',
        label: `View All ${certificates.length} Certificates`,
        hint: '/certificates',
        keywords: 'certificates credentials tesda cisco devfest',
        icon: AwardIcon,
        run: () => navigate('/certificates'),
      },
      {
        id: 'nav-contact',
        group: 'Navigation',
        label: 'Jump to Contact Section',
        hint: '#contact',
        keywords: 'contact message email hire',
        icon: MailIcon,
        run: () => navigate('/#contact'),
      },
      {
        id: 'nav-admin',
        group: 'Console',
        label: 'Open Admin Console',
        hint: '/admin',
        keywords: 'admin console cms edit supabase database',
        icon: SlidersIcon,
        run: () => navigate('/admin'),
      },
      ...LAB_ITEMS.map((item) => ({
        id: `lab-${item.slug}`,
        group: 'Craft Lab',
        label: item.title,
        hint: item.category,
        keywords: `${item.title} ${item.category} ${item.summary}`,
        icon: LabIcon,
        run: () => navigate(`/lab/${item.slug}`),
      })),
      {
        id: 'action-atelier-pass',
        group: 'Actions',
        label: 'Open Atelier Pass (Hire Me ID & QR)',
        hint: 'QR · /id',
        keywords: 'qr pass id card hire me share vcard contact portfolio devfest',
        icon: QrCodeIcon,
        run: () => openPass(),
      },
      {
        id: 'nav-id-page',
        group: 'Navigation',
        label: 'Open Full Digital ID Card (/id)',
        hint: '/id',
        keywords: 'id card hire me qr pass badge',
        icon: QrCodeIcon,
        run: () => navigate('/id'),
      },
      {
        id: 'action-copy-email',
        group: 'Actions',
        label: 'Copy Email Address',
        hint: profile.email,
        keywords: 'copy email mail gmail contact',
        icon: CopyIcon,
        run: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            toast.success('Email copied to clipboard');
          } catch {
            toast.error('Could not access clipboard. Email: ' + profile.email);
          }
        },
      },
      {
        id: 'action-resume',
        group: 'Actions',
        label: 'Open Developer Resume (PDF)',
        hint: 'PDF',
        keywords: 'resume cv download pdf',
        icon: FileTextIcon,
        run: () => {
          window.open(profile.resumeUrl, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'action-github',
        group: 'Actions',
        label: 'Open GitHub Profile',
        hint: profile.handle,
        keywords: 'github code repositories',
        icon: GithubBrandIcon,
        run: () => {
          window.open(githubUrl, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'action-linkedin',
        group: 'Actions',
        label: 'Open LinkedIn Profile',
        hint: 'LinkedIn',
        keywords: 'linkedin profile network',
        icon: LinkedinBrandIcon,
        run: () => {
          window.open(linkedinUrl, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'action-theme',
        group: 'Preferences',
        label:
          theme === 'dark'
            ? 'Switch to Drafting Paper (Light)'
            : 'Switch to Smoked Studio (Dark)',
        hint: 'Theme',
        keywords: 'theme dark light mode appearance',
        icon: theme === 'dark' ? SunIcon : MoonIcon,
        run: () => toggleTheme(),
      },
    ];
    return base;
  }, [navigate, theme, toggleTheme, openPass, profile, projects.length, certificates.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const execute = (action: CommandAction) => {
    close();
    action.run();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[14vh]"
      style={{ overscrollBehavior: 'contain' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <SearchIcon className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <label htmlFor="command-palette-input" className="sr-only">
            Search pages, lab experiments, and actions
          </label>
          <input
            id="command-palette-input"
            ref={inputRef}
            type="text"
            value={query}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((prev) =>
                  filtered.length ? (prev + 1) % filtered.length : 0
                );
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((prev) =>
                  filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
                );
              } else if (e.key === 'Enter' && filtered[activeIndex]) {
                e.preventDefault();
                execute(filtered[activeIndex]);
              }
            }}
            placeholder="Jump to page, lab experiment, or action…"
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={close}
            aria-label="Close command palette"
            className="pressable rounded-md p-1 text-ink-muted hover:bg-surface-raised hover:text-ink"
          >
            <CloseIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          className="max-h-[52vh] overflow-y-auto p-2"
          style={{ overscrollBehavior: 'contain' }}
        >
          {filtered.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-ink-muted">
              No matching commands. Try “projects”, “lab”, “resume”, or “theme”.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => execute(item)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm ${
                    isSelected
                      ? 'bg-surface-raised text-ink'
                      : 'text-ink-secondary hover:bg-surface-raised/60'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-accent' : 'text-ink-muted'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium">{item.label}</span>
                  </span>
                  {item.hint && (
                    <span className="tabular-mono shrink-0 text-[11px] text-ink-muted">
                      {item.hint}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-canvas/60 px-4 py-2 text-[11px] text-ink-muted">
          <span>Use ↑ ↓ and Enter to run</span>
          <span className="tabular-mono" translate="no">
            ESC to close
          </span>
        </div>
      </div>
    </div>
  );
}
