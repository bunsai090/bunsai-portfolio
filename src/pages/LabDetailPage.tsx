import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AppLink } from '@/context/RouterContext';
import { LAB_ITEMS } from '@/data/labItems';
import { Workbench } from '@/components/workbench/Workbench';
import { ClipPathTabsDemo } from '@/components/lab/experiments/ClipPathTabsDemo';
import { SpringDockDemo } from '@/components/lab/experiments/SpringDockDemo';
import {
  QrAssetBadgeDemo,
  type AssetCondition,
} from '@/components/lab/experiments/QrAssetBadgeDemo';
import { HoldToConfirmDemo } from '@/components/lab/experiments/HoldToConfirmDemo';

export function LabDetailPage({ slug }: { slug: string }) {
  const item = LAB_ITEMS.find((entry) => entry.slug === slug);

  // Interactive prop states for each experiment
  const [tabDuration, setTabDuration] = useState(240);
  const [tabRadius, setTabRadius] = useState(10);

  const [dockMag, setDockMag] = useState(1.42);
  const [dockInfluence, setDockInfluence] = useState(110);
  const [dockSmoothing, setDockSmoothing] = useState(0.18);

  const [qrAssetId, setQrAssetId] = useState('ZPPSU-LAB3-PC14');
  const [qrStatus, setQrStatus] = useState<AssetCondition>('operational');
  const [qrSweep, setQrSweep] = useState(true);

  const [holdMs, setHoldMs] = useState(1200);
  const [holdLabel, setHoldLabel] = useState('Hold to deploy build');

  if (!item) {
    return (
      <div className="space-y-4 py-8">
        <AppLink
          href="/lab"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Back to Craft Lab</span>
        </AppLink>
        <h1 className="font-display text-2xl font-bold text-ink">
          Experiment not found
        </h1>
        <p className="text-sm text-ink-secondary">
          That Craft Lab entry does not exist. Choose one of the active experiments from the catalog.
        </p>
      </div>
    );
  }

  const handleReset = () => {
    setTabDuration(240);
    setTabRadius(10);
    setDockMag(1.42);
    setDockInfluence(110);
    setDockSmoothing(0.18);
    setQrAssetId('ZPPSU-LAB3-PC14');
    setQrStatus('operational');
    setQrSweep(true);
    setHoldMs(1200);
    setHoldLabel('Hold to deploy build');
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <AppLink
            href="/lab"
            className="inline-flex items-center gap-1.5 font-medium hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Craft Lab</span>
          </AppLink>
          <span aria-hidden="true">/</span>
          <span className="text-ink-secondary">{item.title}</span>
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink">
          {item.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
          {item.summary}
        </p>
      </div>

      <Workbench.Root onReset={handleReset}>
        <Workbench.Stage sourceCode={item.sourceCode} usageCode={item.usageCode}>
          {item.slug === 'clip-path-tabs' && (
            <ClipPathTabsDemo durationMs={tabDuration} radiusPx={tabRadius} />
          )}
          {item.slug === 'spring-dock' && (
            <SpringDockDemo
              magnification={dockMag}
              influencePx={dockInfluence}
              smoothing={dockSmoothing}
            />
          )}
          {item.slug === 'qr-asset-badge' && (
            <QrAssetBadgeDemo
              assetId={qrAssetId}
              status={qrStatus}
              scanSweep={qrSweep}
            />
          )}
          {item.slug === 'hold-to-confirm' && (
            <HoldToConfirmDemo holdMs={holdMs} label={holdLabel} />
          )}
        </Workbench.Stage>

        <Workbench.Controls>
          {item.slug === 'clip-path-tabs' && (
            <>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="ctrl-duration" className="font-medium text-ink-secondary">
                    Transition duration
                  </label>
                  <span className="tabular-mono text-ink">{tabDuration}ms</span>
                </div>
                <input
                  id="ctrl-duration"
                  type="range"
                  min={120}
                  max={450}
                  step={10}
                  value={tabDuration}
                  onChange={(e) => setTabDuration(Number(e.target.value))}
                  className="atelier-range mt-2"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="ctrl-radius" className="font-medium text-ink-secondary">
                    Corner radius
                  </label>
                  <span className="tabular-mono text-ink">{tabRadius}px</span>
                </div>
                <input
                  id="ctrl-radius"
                  type="range"
                  min={4}
                  max={20}
                  step={1}
                  value={tabRadius}
                  onChange={(e) => setTabRadius(Number(e.target.value))}
                  className="atelier-range mt-2"
                />
              </div>
            </>
          )}

          {item.slug === 'spring-dock' && (
            <>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="ctrl-mag" className="font-medium text-ink-secondary">
                    Peak magnification
                  </label>
                  <span className="tabular-mono text-ink">{dockMag.toFixed(2)}×</span>
                </div>
                <input
                  id="ctrl-mag"
                  type="range"
                  min={1.1}
                  max={1.75}
                  step={0.02}
                  value={dockMag}
                  onChange={(e) => setDockMag(Number(e.target.value))}
                  className="atelier-range mt-2"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="ctrl-influence" className="font-medium text-ink-secondary">
                    Influence radius
                  </label>
                  <span className="tabular-mono text-ink">{dockInfluence}px</span>
                </div>
                <input
                  id="ctrl-influence"
                  type="range"
                  min={60}
                  max={180}
                  step={5}
                  value={dockInfluence}
                  onChange={(e) => setDockInfluence(Number(e.target.value))}
                  className="atelier-range mt-2"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="ctrl-smoothing" className="font-medium text-ink-secondary">
                    Spring smoothing
                  </label>
                  <span className="tabular-mono text-ink">{dockSmoothing.toFixed(2)}</span>
                </div>
                <input
                  id="ctrl-smoothing"
                  type="range"
                  min={0.08}
                  max={0.35}
                  step={0.01}
                  value={dockSmoothing}
                  onChange={(e) => setDockSmoothing(Number(e.target.value))}
                  className="atelier-range mt-2"
                />
              </div>
            </>
          )}

          {item.slug === 'qr-asset-badge' && (
            <>
              <div>
                <label
                  htmlFor="ctrl-asset-id"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Asset Identifier
                </label>
                <input
                  id="ctrl-asset-id"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={qrAssetId}
                  onChange={(e) => setQrAssetId(e.target.value)}
                  placeholder="ZPPSU-LAB3-PC14…"
                  className="tabular-mono mt-1.5 w-full rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs text-ink"
                />
              </div>
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="ctrl-asset-status"
                    className="block text-xs font-medium text-ink-secondary"
                  >
                    Triage status
                  </label>
                  <select
                    id="ctrl-asset-status"
                    value={qrStatus}
                    onChange={(e) => setQrStatus(e.target.value as AssetCondition)}
                    className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs text-ink"
                  >
                    <option value="operational">Operational</option>
                    <option value="maintenance">In Maintenance</option>
                    <option value="repair">Needs Repair</option>
                  </select>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={qrSweep}
                    onChange={(e) => setQrSweep(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Enable scan-line sweep</span>
                </label>
              </div>
            </>
          )}

          {item.slug === 'hold-to-confirm' && (
            <>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="ctrl-holdms" className="font-medium text-ink-secondary">
                    Hold duration
                  </label>
                  <span className="tabular-mono text-ink">{holdMs}ms</span>
                </div>
                <input
                  id="ctrl-holdms"
                  type="range"
                  min={500}
                  max={2400}
                  step={100}
                  value={holdMs}
                  onChange={(e) => setHoldMs(Number(e.target.value))}
                  className="atelier-range mt-2"
                />
              </div>
              <div>
                <label
                  htmlFor="ctrl-holdlabel"
                  className="block text-xs font-medium text-ink-secondary"
                >
                  Button label
                </label>
                <input
                  id="ctrl-holdlabel"
                  type="text"
                  autoComplete="off"
                  value={holdLabel}
                  onChange={(e) => setHoldLabel(e.target.value)}
                  placeholder="Hold to deploy build…"
                  className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs text-ink"
                />
              </div>
            </>
          )}
        </Workbench.Controls>

        <section className="atelier-card p-5">
          <h2 className="font-display text-base font-semibold text-ink">
            Engineering Notes
          </h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-secondary">
            {item.highlights.map((note) => (
              <li key={note} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </section>

        <Workbench.PropsTable props={item.props} />
      </Workbench.Root>
    </div>
  );
}
