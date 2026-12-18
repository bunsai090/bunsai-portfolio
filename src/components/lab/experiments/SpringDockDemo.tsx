import { useEffect, useRef, useState } from 'react';
import { AwardIcon, HomeIcon, LabIcon, MailIcon, WorkIcon } from '@/components/icons/SolarIcons';

const DOCK_ITEMS = [
  { id: 'overview', label: 'Overview', icon: HomeIcon },
  { id: 'projects', label: 'Projects', icon: WorkIcon },
  { id: 'lab', label: 'Craft Lab', icon: LabIcon },
  { id: 'credentials', label: 'Credentials', icon: AwardIcon },
  { id: 'contact', label: 'Contact', icon: MailIcon },
] as const;

interface SpringDockDemoProps {
  magnification?: number;
  influencePx?: number;
  smoothing?: number;
}

export function SpringDockDemo({
  magnification = 1.42,
  influencePx = 110,
  smoothing = 0.18,
}: SpringDockDemoProps) {
  const [pointerX, setPointerX] = useState<number | null>(null);
  const [activeId, setActiveId] = useState<string>('lab');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [scales, setScales] = useState<number[]>(() => DOCK_ITEMS.map(() => 1));

  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scalesRef = useRef<number[]>(DOCK_ITEMS.map(() => 1));

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      const flat = DOCK_ITEMS.map(() => 1);
      scalesRef.current = flat;
      setScales(flat);
      return;
    }

    let rafId = 0;

    const tick = () => {
      let needsAnotherFrame = false;
      const next = DOCK_ITEMS.map((_, idx) => {
        let target = 1;
        const el = btnRefs.current[idx];
        if (pointerX !== null && el) {
          const rect = el.getBoundingClientRect();
          const center = rect.left + rect.width / 2;
          const dist = Math.abs(pointerX - center);
          if (dist < influencePx) {
            const falloff = Math.cos((dist / influencePx) * (Math.PI / 2));
            target = 1 + (magnification - 1) * falloff * falloff;
          }
        }
        const current = scalesRef.current[idx];
        const interpolated = current + (target - current) * smoothing;
        if (Math.abs(target - interpolated) > 0.002) {
          needsAnotherFrame = true;
          return interpolated;
        }
        return target;
      });

      scalesRef.current = next;
      setScales(next);
      if (needsAnotherFrame) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [pointerX, magnification, influencePx, smoothing]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        onPointerMove={(e) => setPointerX(e.clientX)}
        onPointerLeave={() => {
          setPointerX(null);
          setHoveredId(null);
        }}
        className="inline-flex items-end gap-2.5 rounded-2xl border border-border-strong bg-surface px-3.5 py-3"
      >
        {DOCK_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          const scale = scales[idx] ?? 1;
          const isSelected = activeId === item.id;
          const showTip = hoveredId === item.id;

          return (
            <div key={item.id} className="relative flex flex-col items-center">
              {showTip && (
                <span
                  role="tooltip"
                  className="pointer-events-none absolute -top-8 whitespace-nowrap rounded-md border border-border-strong bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink"
                >
                  {item.label}
                </span>
              )}
              <button
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                aria-label={item.label}
                aria-pressed={isSelected}
                onMouseEnter={() => setHoveredId(item.id)}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => setActiveId(item.id)}
                style={{
                  transform: `scale(${scale.toFixed(3)}) translateY(${(-(scale - 1) * 14).toFixed(2)}px)`,
                  transformOrigin: 'bottom center',
                }}
                className={`pressable flex h-11 w-11 items-center justify-center rounded-xl border ${
                  isSelected
                    ? 'border-accent bg-accent text-accent-ink'
                    : 'border-border bg-canvas text-ink-secondary hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      <p className="tabular-mono text-xs text-ink-muted">
        Selected: <span className="text-ink">{activeId}</span> · peak{' '}
        {magnification.toFixed(2)}× · radius {influencePx}px
      </p>
    </div>
  );
}
