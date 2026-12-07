import { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Layers,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AppLink, useRouter } from '@/context/RouterContext';
import { LAB_ITEMS, type LabCategory, type LabItemMeta } from '@/data/labItems';

const CATEGORIES: Array<'All' | LabCategory> = [
  'All',
  'UI Primitives',
  'Interactions',
  'Systems',
];

function getIcon(slug: LabItemMeta['slug']) {
  switch (slug) {
    case 'clip-path-tabs':
      return Layers;
    case 'spring-dock':
      return Sparkles;
    case 'qr-asset-badge':
      return QrCode;
    case 'hold-to-confirm':
      return ShieldCheck;
  }
}

export function LabIndexPage() {
  const { getQueryParam, setQueryParam } = useRouter();
  const rawCategory = getQueryParam('category');
  const activeCategory: 'All' | LabCategory =
    rawCategory === 'UI Primitives' ||
    rawCategory === 'Interactions' ||
    rawCategory === 'Systems'
      ? rawCategory
      : 'All';

  const visibleItems = useMemo(() => {
    if (activeCategory === 'All') return LAB_ITEMS;
    return LAB_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="space-y-8">
      <div>
        <AppLink
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Back to Overview</span>
        </AppLink>

        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink">
          Craft Lab
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
          Standalone interactive UI primitives and system widgets extracted from my portfolio and application work—inspect live controls and copy clean TypeScript source.
        </p>

        <div
          className="mt-5 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter Craft Lab components"
        >
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            const count =
              category === 'All'
                ? LAB_ITEMS.length
                : LAB_ITEMS.filter((i) => i.category === category).length;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setQueryParam('category', category === 'All' ? null : category)
                }
                className={`pressable inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                  active
                    ? 'border-accent bg-accent text-accent-ink font-semibold'
                    : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink'
                }`}
              >
                <span>{category}</span>
                <span className="tabular-mono opacity-75">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {visibleItems.map((item) => {
          const Icon = getIcon(item.slug);
          return (
            <AppLink
              key={item.slug}
              href={`/lab/${item.slug}`}
              className="atelier-card atelier-card-interactive group flex items-start gap-4 p-5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-canvas text-accent">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="truncate font-display text-lg font-semibold text-ink group-hover:text-accent">
                    {item.title}
                  </h2>
                  <ArrowRight
                    className="atelier-arrow-nudge h-4 w-4 shrink-0 text-ink-muted group-hover:text-accent"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {item.summary}
                </p>
                <div className="tabular-mono mt-3 text-[11px] text-ink-muted">
                  {item.category} · {item.fileCount} {item.fileCount === 1 ? 'file' : 'files'} ·{' '}
                  {item.updatedAt}
                </div>
              </div>
            </AppLink>
          );
        })}
      </div>
    </div>
  );
}
