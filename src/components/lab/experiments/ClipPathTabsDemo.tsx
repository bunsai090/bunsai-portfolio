import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';

export interface ClipTabItem {
  id: string;
  label: string;
}

interface ClipPathTabsDemoProps {
  items?: ClipTabItem[];
  durationMs?: number;
  radiusPx?: number;
  compact?: boolean;
}

const DEFAULT_ITEMS: ClipTabItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'metrics', label: 'Metrics' },
  { id: 'audit', label: 'Audit' },
  { id: 'export', label: 'Export' },
];

export function ClipPathTabsDemo({
  items = DEFAULT_ITEMS,
  durationMs = 240,
  radiusPx = 10,
  compact = false,
}: ClipPathTabsDemoProps) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? 'overview');
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [clip, setClip] = useState({ left: 0, right: 75 });

  const updateClip = useCallback(() => {
    const container = containerRef.current;
    const idx = items.findIndex((item) => item.id === activeId);
    const activeBtn = btnRefs.current[idx];
    if (!container || !activeBtn || container.offsetWidth === 0) return;

    const total = container.offsetWidth;
    const leftPct = (activeBtn.offsetLeft / total) * 100;
    const rightPct = 100 - ((activeBtn.offsetLeft + activeBtn.offsetWidth) / total) * 100;

    setClip({
      left: Math.max(0, leftPct),
      right: Math.max(0, rightPct),
    });
  }, [items, activeId]);

  useEffect(() => {
    updateClip();
    window.addEventListener('resize', updateClip);
    return () => window.removeEventListener('resize', updateClip);
  }, [updateClip]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % items.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + items.length) % items.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = items.length - 1;
    else return;

    e.preventDefault();
    const target = items[nextIdx];
    if (target) {
      setActiveId(target.id);
      btnRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        ref={containerRef}
        role="tablist"
        aria-label="Clip-path segmented control demo"
        style={{ borderRadius: `${radiusPx}px` }}
        className="relative inline-flex items-center border border-border-strong bg-canvas p-1"
      >
        {items.map((item, idx) => (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            tabIndex={activeId === item.id ? 0 : -1}
            aria-selected={activeId === item.id}
            onClick={() => setActiveId(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            style={{ borderRadius: `${Math.max(4, radiusPx - 3)}px` }}
            className={`relative z-10 font-medium text-ink-secondary ${
              compact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-xs sm:text-sm'
            }`}
          >
            {item.label}
          </button>
        ))}

        <div
          aria-hidden="true"
          style={{
            borderRadius: `${radiusPx}px`,
            clipPath: `inset(4px ${clip.right.toFixed(2)}% 4px ${clip.left.toFixed(2)}% round ${Math.max(4, radiusPx - 3)}px)`,
            transition: `clip-path ${durationMs}ms cubic-bezier(0.23, 1, 0.32, 1)`,
          }}
          className="pointer-events-none absolute inset-0 z-20 inline-flex items-center bg-accent p-1"
        >
          {items.map((item) => (
            <span
              key={item.id}
              className={`font-semibold text-accent-ink ${
                compact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-xs sm:text-sm'
              }`}
            >
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <p className="tabular-mono text-xs text-ink-muted">
        Active panel: <span className="text-ink">{activeId}</span> · clip-path{' '}
        {durationMs}ms ease-out
      </p>
    </div>
  );
}
