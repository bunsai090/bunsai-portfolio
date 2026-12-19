import { usePortfolio } from '@/context/PortfolioContext';
import {
  ArrowUpRightIcon,
  SlidersIcon,
  SparklesIcon,
} from '@/components/icons/SolarIcons';

export function CurrentlyOnDeskCard() {
  const { desk } = usePortfolio();

  const hasMusicLink = Boolean(desk.musicUrl && desk.musicUrl.trim());

  const trackBlock = (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-canvas/75 px-3 py-2.5 transition-colors duration-150 hover:border-border-strong">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex h-5 w-5 shrink-0 items-end justify-center gap-[2px] rounded-md border border-border bg-surface p-1"
        >
          <span
            className={`h-full w-[2px] rounded-full ${
              desk.musicPlaying
                ? 'eq-bar-1 bg-status-live'
                : 'scale-y-50 bg-ink-muted/60'
            }`}
          />
          <span
            className={`h-full w-[2px] rounded-full ${
              desk.musicPlaying
                ? 'eq-bar-2 bg-status-live'
                : 'scale-y-75 bg-ink-muted/60'
            }`}
          />
          <span
            className={`h-full w-[2px] rounded-full ${
              desk.musicPlaying
                ? 'eq-bar-3 bg-status-live'
                : 'scale-y-40 bg-ink-muted/60'
            }`}
          />
        </span>

        <div className="min-w-0">
          <div className="truncate text-xs font-medium text-ink">
            {desk.musicTrack}
          </div>
          <div className="truncate text-[11px] text-ink-muted">
            {desk.musicArtist}
          </div>
        </div>
      </div>

      {hasMusicLink && (
        <ArrowUpRightIcon
          className="h-3.5 w-3.5 shrink-0 text-ink-muted group-hover:text-accent"
          aria-hidden="true"
        />
      )}
    </div>
  );

  return (
    <section aria-labelledby="desk-heading" className="atelier-card p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersIcon className="h-4 w-4 text-accent" aria-hidden="true" />
          <h2 id="desk-heading" className="font-display text-base font-semibold text-ink">
            Currently on My Desk
          </h2>
        </div>

        <span
          className={`tabular-mono inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
            desk.musicPlaying
              ? 'border-status-live/35 bg-status-live/10 text-status-live'
              : 'border-border bg-canvas text-ink-muted'
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${
              desk.musicPlaying ? 'bg-status-live' : 'bg-ink-muted'
            }`}
          />
          <span>{desk.musicPlaying ? 'Listening' : 'Focus Mode'}</span>
        </span>
      </div>

      {/* Currently Listening */}
      <div className="mt-4 space-y-1.5">
        <div className="tabular-mono text-[10px] tracking-wider text-ink-muted uppercase">
          Now Playing
        </div>
        {hasMusicLink ? (
          <a
            href={desk.musicUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="group block focus-visible:rounded-xl"
          >
            {trackBlock}
          </a>
        ) : (
          trackBlock
        )}
      </div>

      {/* Latest Shipped Build Log */}
      <div className="mt-4 border-t border-border/70 pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="tabular-mono inline-flex items-center gap-1 text-[10px] tracking-wider text-ink-muted uppercase">
            <SparklesIcon className="h-3 w-3 text-accent" aria-hidden="true" />
            <span>Latest Shipped</span>
          </span>
          {desk.shippedAt && (
            <span className="tabular-mono text-[10px] text-accent">
              {desk.shippedAt}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
          {desk.shippedNote}
        </p>
      </div>

      {/* Hardware & Dev Environment Specs */}
      <dl className="tabular-mono mt-4 space-y-1.5 border-t border-border/70 pt-3.5 text-[11px]">
        <div className="flex items-center justify-between gap-3">
          <dt className="shrink-0 text-ink-muted">EDITOR</dt>
          <dd className="truncate text-ink-secondary" translate="no">
            {desk.editorSetup}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="shrink-0 text-ink-muted">SYSTEM</dt>
          <dd className="truncate text-ink-secondary">
            {desk.hardwareSetup}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="shrink-0 text-ink-muted">STACK</dt>
          <dd className="truncate text-ink-secondary" translate="no">
            {desk.terminalShell}
          </dd>
        </div>
      </dl>
    </section>
  );
}
