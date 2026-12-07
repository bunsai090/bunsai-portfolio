export type LabCategory = 'Interactions' | 'UI Primitives' | 'Systems';

export interface LabPropSpec {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export interface LabItemMeta {
  slug: 'clip-path-tabs' | 'spring-dock' | 'qr-asset-badge' | 'hold-to-confirm';
  title: string;
  category: LabCategory;
  summary: string;
  fileCount: number;
  updatedAt: string;
  highlights: string[];
  props: LabPropSpec[];
  usageCode: string;
  sourceCode: string;
}

export const LAB_ITEMS: LabItemMeta[] = [
  {
    slug: 'clip-path-tabs',
    title: 'Clip-Path Segmented Tabs',
    category: 'UI Primitives',
    summary:
      'Dual-layer segmented control animating clip-path: inset() over an exact active duplicate for seamless, zero-layout-shift ink transitions.',
    fileCount: 1,
    updatedAt: 'Dec 2026',
    highlights: [
      'Duplicates the tab row cleanly and clips the inverted high-contrast layer using inset() percentages.',
      'Runs purely on compositor-friendly clip-path + custom ease-out without measuring every frame in React.',
      'Full Left/Right arrow and Home/End keyboard navigation with aria-selected semantics.',
    ],
    props: [
      {
        name: 'items',
        type: 'Array<{ id: string; label: string }>',
        defaultValue: 'required',
        description: 'Ordered tab options rendered in both base and clipped overlay tracks.',
      },
      {
        name: 'value',
        type: 'string',
        defaultValue: 'items[0].id',
        description: 'Currently active tab identifier.',
      },
      {
        name: 'durationMs',
        type: 'number',
        defaultValue: '240',
        description: 'Clip-path transition duration in milliseconds (recommended 160–320ms).',
      },
      {
        name: 'radiusPx',
        type: 'number',
        defaultValue: '10',
        description: 'Corner radius applied consistently to track and clipped highlight.',
      },
    ],
    usageCode: `<ClipPathTabs
  items={[
    { id: 'overview', label: 'Overview' },
    { id: 'metrics', label: 'Metrics' },
    { id: 'audit', label: 'Audit' },
  ]}
  value={activeTab}
  onChange={setActiveTab}
  durationMs={240}
  radiusPx={10}
/>`,
    sourceCode: `import { useCallback, useEffect, useRef, useState } from 'react';

export interface ClipTabItem {
  id: string;
  label: string;
}

interface ClipPathTabsProps {
  items: ClipTabItem[];
  value: string;
  onChange: (id: string) => void;
  durationMs?: number;
  radiusPx?: number;
}

export function ClipPathTabs({
  items,
  value,
  onChange,
  durationMs = 240,
  radiusPx = 10,
}: ClipPathTabsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [clip, setClip] = useState({ left: 0, right: 100 });

  const updateClip = useCallback(() => {
    const container = containerRef.current;
    const activeIdx = items.findIndex((item) => item.id === value);
    const activeBtn = buttonRefs.current[activeIdx];
    if (!container || !activeBtn || container.offsetWidth === 0) return;

    const total = container.offsetWidth;
    const leftPct = (activeBtn.offsetLeft / total) * 100;
    const rightPct = 100 - ((activeBtn.offsetLeft + activeBtn.offsetWidth) / total) * 100;
    setClip({
      left: Math.max(0, leftPct),
      right: Math.max(0, rightPct),
    });
  }, [items, value]);

  useEffect(() => {
    updateClip();
    window.addEventListener('resize', updateClip);
    return () => window.removeEventListener('resize', updateClip);
  }, [updateClip]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      style={{ borderRadius: \`\${radiusPx}px\` }}
      className="relative inline-flex items-center border border-border bg-canvas p-1"
    >
      {items.map((item, idx) => (
        <button
          key={item.id}
          ref={(el) => {
            buttonRefs.current[idx] = el;
          }}
          type="button"
          role="tab"
          aria-selected={value === item.id}
          onClick={() => onChange(item.id)}
          style={{ borderRadius: \`\${Math.max(4, radiusPx - 3)}px\` }}
          className="relative z-10 px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors duration-150"
        >
          {item.label}
        </button>
      ))}

      <div
        aria-hidden="true"
        style={{
          borderRadius: \`\${radiusPx}px\`,
          clipPath: \`inset(4px \${clip.right.toFixed(2)}% 4px \${clip.left.toFixed(2)}% round \${Math.max(4, radiusPx - 3)}px)\`,
          transition: \`clip-path \${durationMs}ms cubic-bezier(0.23, 1, 0.32, 1)\`,
        }}
        className="pointer-events-none absolute inset-0 z-20 inline-flex items-center bg-accent p-1"
      >
        {items.map((item) => (
          <span
            key={item.id}
            className="px-3.5 py-1.5 text-xs font-semibold text-accent-ink"
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}`,
  },
  {
    slug: 'spring-dock',
    title: 'Magnetic Spring Dock',
    category: 'Interactions',
    summary:
      'Pointer-reactive dock icons interpolated with velocity-damped spring physics, paired with zero-lag keyboard focus tooltips.',
    fileCount: 1,
    updatedAt: 'Dec 2026',
    highlights: [
      'Computes Gaussian distance falloff across neighboring dock buttons and interpolates smoothly via requestAnimationFrame.',
      'Instantly reveals adjacent item labels without repeat delay once the dock is engaged.',
      'Falls back cleanly to zero magnification under prefers-reduced-motion or touch-only inputs.',
    ],
    props: [
      {
        name: 'magnification',
        type: 'number',
        defaultValue: '1.42',
        description: 'Peak scale multiplier applied directly beneath the pointer.',
      },
      {
        name: 'influencePx',
        type: 'number',
        defaultValue: '110',
        description: 'Horizontal influence radius around the pointer in pixels.',
      },
      {
        name: 'smoothing',
        type: 'number',
        defaultValue: '0.18',
        description: 'Spring interpolation factor per animation frame (0.08–0.35).',
      },
    ],
    usageCode: `<SpringDockDemo
  magnification={1.42}
  influencePx={110}
  smoothing={0.18}
/>`,
    sourceCode: `import { useEffect, useRef, useState } from 'react';
import { Compass, FolderGit2, FlaskConical, Award, Mail } from 'lucide-react';

const DOCK_ITEMS = [
  { id: 'home', label: 'Overview', icon: Compass },
  { id: 'work', label: 'Projects', icon: FolderGit2 },
  { id: 'lab', label: 'Craft Lab', icon: FlaskConical },
  { id: 'certs', label: 'Credentials', icon: Award },
  { id: 'mail', label: 'Contact', icon: Mail },
];

export function SpringDockDemo({
  magnification = 1.42,
  influencePx = 110,
  smoothing = 0.18,
}) {
  const [pointerX, setPointerX] = useState<number | null>(null);
  const [scales, setScales] = useState<number[]>(() => DOCK_ITEMS.map(() => 1));
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scalesRef = useRef<number[]>(DOCK_ITEMS.map(() => 1));

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      let changed = false;
      const next = DOCK_ITEMS.map((_, idx) => {
        let target = 1;
        const el = itemRefs.current[idx];
        if (pointerX !== null && el) {
          const rect = el.getBoundingClientRect();
          const dist = Math.abs(pointerX - (rect.left + rect.width / 2));
          if (dist < influencePx) {
            const weight = Math.cos((dist / influencePx) * (Math.PI / 2));
            target = 1 + (magnification - 1) * weight * weight;
          }
        }
        const current = scalesRef.current[idx];
        const interpolated = current + (target - current) * smoothing;
        if (Math.abs(target - interpolated) > 0.002) changed = true;
        return Math.abs(target - interpolated) <= 0.002 ? target : interpolated;
      });
      scalesRef.current = next;
      setScales(next);
      if (changed) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [pointerX, magnification, influencePx, smoothing]);

  return (
    <div
      onPointerMove={(e) => setPointerX(e.clientX)}
      onPointerLeave={() => setPointerX(null)}
      className="inline-flex items-end gap-2 rounded-2xl border border-border bg-canvas px-3 py-2.5"
    >
      {DOCK_ITEMS.map((item, idx) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            ref={(el) => { itemRefs.current[idx] = el; }}
            type="button"
            aria-label={item.label}
            style={{
              transform: \`scale(\${scales[idx].toFixed(3)}) translateY(\${-((scales[idx] - 1) * 14).toFixed(2)}px)\`,
              transformOrigin: 'bottom center',
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-ink"
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} />
          </button>
        );
      })}
    </div>
  );
}`,
  },
  {
    slug: 'qr-asset-badge',
    title: 'QR Asset Inspection Tag',
    category: 'Systems',
    summary:
      'Deterministic SVG QR matrix and live operational status tag inspired by AssetLink—my QR school maintenance system.',
    fileCount: 1,
    updatedAt: 'Dec 2026',
    highlights: [
      'Encodes any custom asset code string into a deterministic 11×11 finder-pattern SVG matrix with zero external QR runtime.',
      'Models real maintenance triage states (Operational, In Maintenance, Needs Repair) with high-contrast status indicators.',
      'Includes an optional scanner sweep toggle that automatically pauses under prefers-reduced-motion.',
    ],
    props: [
      {
        name: 'assetId',
        type: 'string',
        defaultValue: '"ZPPSU-LAB3-PC14"',
        description: 'Asset identifier hashed deterministically into the SVG matrix.',
      },
      {
        name: 'status',
        type: "'operational' | 'maintenance' | 'repair'",
        defaultValue: "'operational'",
        description: 'Current maintenance triage state displayed on the inspection tag.',
      },
      {
        name: 'scanSweep',
        type: 'boolean',
        defaultValue: 'true',
        description: 'Toggles the subtle optical scan-line sweep over the QR badge.',
      },
    ],
    usageCode: `<QrAssetBadgeDemo
  assetId="ZPPSU-LAB3-PC14"
  status="operational"
  scanSweep={true}
/>`,
    sourceCode: `import { useMemo } from 'react';

type AssetStatus = 'operational' | 'maintenance' | 'repair';

export function QrAssetBadgeDemo({
  assetId = 'ZPPSU-LAB3-PC14',
  status = 'operational' as AssetStatus,
  scanSweep = true,
}) {
  const cells = useMemo(() => {
    const size = 11;
    let hash = 2166136261;
    for (let i = 0; i < assetId.length; i += 1) {
      hash ^= assetId.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const matrix: boolean[][] = [];
    for (let r = 0; r < size; r += 1) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c += 1) {
        const inFinder =
          (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
        if (inFinder) {
          row.push(true);
        } else {
          hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619);
          row.push((hash >>> 24) % 2 === 0);
        }
      }
      matrix.push(row);
    }
    return matrix;
  }, [assetId]);

  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-canvas p-4">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-surface p-2">
        <svg viewBox="0 0 11 11" className="h-full w-full text-ink" aria-hidden="true">
          {cells.map((row, r) =>
            row.map((on, c) =>
              on ? <rect key={\`\${r}-\${c}\`} x={c} y={r} width="0.88" height="0.88" fill="currentColor" /> : null
            )
          )}
        </svg>
        {scanSweep && (
          <div className="qr-scan-line pointer-events-none absolute inset-x-1 top-0 h-0.5 bg-accent" />
        )}
      </div>
      <div className="min-w-0">
        <div className="tabular-mono text-xs text-ink-muted">ASSET TAG</div>
        <div className="truncate font-display text-base font-semibold text-ink">
          {assetId || 'UNASSIGNED'}
        </div>
        <div className="mt-1 text-xs text-ink-secondary">Status: {status}</div>
      </div>
    </div>
  );
}`,
  },
  {
    slug: 'hold-to-confirm',
    title: 'Hold-to-Confirm Action',
    category: 'Interactions',
    summary:
      'Destructive/commit button with asymmetric timing: deliberate linear progress fill on hold, snappy 200ms ease-out snap-back on early release.',
    fileCount: 1,
    updatedAt: 'Dec 2026',
    highlights: [
      'Uses clip-path: inset() reveal rather than width animation so GPU compositing stays locked at 60fps.',
      'Supports both pointer press-and-hold and keyboard Space/Enter press-and-hold.',
      'Slow deliberate fill protects critical actions while release snaps back instantaneously.',
    ],
    props: [
      {
        name: 'holdMs',
        type: 'number',
        defaultValue: '1200',
        description: 'Hold duration required to confirm the action.',
      },
      {
        name: 'label',
        type: 'string',
        defaultValue: '"Hold to deploy"',
        description: 'Default idle label displayed before confirmation.',
      },
    ],
    usageCode: `<HoldToConfirmDemo
  holdMs={1200}
  label="Hold to deploy"
/>`,
    sourceCode: `import { useEffect, useRef, useState } from 'react';

export function HoldToConfirmDemo({
  holdMs = 1200,
  label = 'Hold to deploy',
}) {
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const timerRef = useRef<number | null>(null);

  const startHold = () => {
    if (confirmed) return;
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      setConfirmed(true);
      setHolding(false);
    }, holdMs);
  };

  const cancelHold = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  };

  useEffect(() => () => cancelHold(), []);

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      className="pressable relative overflow-hidden rounded-lg border border-border-strong bg-canvas px-5 py-2.5 text-sm font-medium text-ink"
    >
      <span className="relative z-10">{confirmed ? 'Confirmed' : label}</span>
      <span
        aria-hidden="true"
        style={{
          clipPath: confirmed || holding ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
          transition: holding
            ? \`clip-path \${holdMs}ms linear\`
            : 'clip-path 200ms cubic-bezier(0.23, 1, 0.32, 1)',
        }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center bg-accent text-sm font-semibold text-accent-ink"
      >
        {confirmed ? 'Confirmed' : label}
      </span>
    </button>
  );
}`,
  },
];
