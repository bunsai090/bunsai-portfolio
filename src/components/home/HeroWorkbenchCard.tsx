import { useState } from 'react';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { AppLink } from '@/context/RouterContext';
import { ClipPathTabsDemo } from '@/components/lab/experiments/ClipPathTabsDemo';
import {
  QrAssetBadgeDemo,
  type AssetCondition,
} from '@/components/lab/experiments/QrAssetBadgeDemo';

type WorkbenchTab = 'tabs' | 'qr';

export function HeroWorkbenchCard() {
  const [mode, setMode] = useState<WorkbenchTab>('tabs');
  const [assetStatus, setAssetStatus] = useState<AssetCondition>('operational');

  return (
    <section
      aria-label="Interactive Craft Workbench"
      className="atelier-card overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
          <h2 className="font-display text-sm font-semibold text-ink">
            Live Workbench
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Select live demo"
          className="inline-flex rounded-lg border border-border bg-canvas p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'tabs'}
            onClick={() => setMode('tabs')}
            className={`pressable rounded-md px-2.5 py-1 text-[11px] font-medium ${
              mode === 'tabs'
                ? 'bg-accent text-accent-ink font-semibold'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Clip Tabs
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'qr'}
            onClick={() => setMode('qr')}
            className={`pressable rounded-md px-2.5 py-1 text-[11px] font-medium ${
              mode === 'qr'
                ? 'bg-accent text-accent-ink font-semibold'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            QR Asset Tag
          </button>
        </div>
      </div>

      <div className="bg-canvas/55 px-4 py-5">
        {mode === 'tabs' ? (
          <ClipPathTabsDemo
            compact
            items={[
              { id: 'design', label: 'Figma' },
              { id: 'react', label: 'React' },
              { id: 'ship', label: 'Ship' },
            ]}
          />
        ) : (
          <div className="space-y-3">
            <QrAssetBadgeDemo
              assetId="ZPPSU-LAB3-PC14"
              status={assetStatus}
              scanSweep
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-ink-muted">Triage state:</span>
              <div className="flex gap-1.5">
                {(['operational', 'maintenance', 'repair'] as const).map((state) => (
                  <button
                    key={state}
                    type="button"
                    onClick={() => setAssetStatus(state)}
                    className={`pressable rounded-md border px-2 py-0.5 text-[11px] capitalize ${
                      assetStatus === state
                        ? 'border-accent bg-accent/15 text-accent font-medium'
                        : 'border-border bg-surface text-ink-muted hover:text-ink'
                    }`}
                  >
                    {state}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs">
        <span className="text-ink-muted">
          {mode === 'tabs'
            ? 'Dual-layer clip-path inset() transition'
            : 'AssetLink-inspired deterministic QR matrix'}
        </span>
        <AppLink
          href={mode === 'tabs' ? '/lab/clip-path-tabs' : '/lab/qr-asset-badge'}
          className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
        >
          <span>Inspect</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </AppLink>
      </div>
    </section>
  );
}
