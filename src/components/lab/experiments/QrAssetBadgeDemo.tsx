import { useMemo } from 'react';
import { CheckCircleIcon, WarningIcon, WrenchIcon, type SolarIcon } from '@/components/icons/SolarIcons';

export type AssetCondition = 'operational' | 'maintenance' | 'repair';

interface QrAssetBadgeDemoProps {
  assetId?: string;
  status?: AssetCondition;
  scanSweep?: boolean;
}

const STATUS_META: Record<
  AssetCondition,
  { label: string; icon: SolarIcon; toneClass: string }
> = {
  operational: {
    label: 'Operational',
    icon: CheckCircleIcon,
    toneClass: 'text-status-live border-status-live/40 bg-status-live/10',
  },
  maintenance: {
    label: 'In Maintenance',
    icon: WrenchIcon,
    toneClass: 'text-accent border-accent/40 bg-accent/10',
  },
  repair: {
    label: 'Needs Repair',
    icon: WarningIcon,
    toneClass: 'text-ink border-border-strong bg-surface-raised',
  },
};

export function QrAssetBadgeDemo({
  assetId = 'ZPPSU-LAB3-PC14',
  status = 'operational',
  scanSweep = true,
}: QrAssetBadgeDemoProps) {
  const cells = useMemo(() => {
    const size = 11;
    const seedInput = assetId.trim() || 'UNASSIGNED';
    let hash = 2166136261;
    for (let i = 0; i < seedInput.length; i += 1) {
      hash ^= seedInput.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const matrix: boolean[][] = [];
    for (let r = 0; r < size; r += 1) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c += 1) {
        const topLeft = r < 3 && c < 3;
        const topRight = r < 3 && c >= size - 3;
        const bottomLeft = r >= size - 3 && c < 3;

        if (topLeft || topRight || bottomLeft) {
          const lr = r >= size - 3 ? r - (size - 3) : r;
          const lc = c >= size - 3 ? c - (size - 3) : c;
          row.push(!(lr === 1 && lc === 1));
        } else {
          hash = Math.imul(hash ^ (r * 37 + c * 19), 16777619);
          row.push((hash >>> 23) % 2 === 0);
        }
      }
      matrix.push(row);
    }
    return matrix;
  }, [assetId]);

  const meta = STATUS_META[status];
  const StatusIcon = meta.icon;

  return (
    <div className="w-full max-w-sm rounded-xl border border-border-strong bg-surface p-4">
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-canvas p-2">
          <svg
            viewBox="0 0 11 11"
            className="h-full w-full text-ink"
            aria-hidden="true"
          >
            {cells.map((row, r) =>
              row.map((active, c) =>
                active ? (
                  <rect
                    key={`${r}-${c}`}
                    x={c + 0.06}
                    y={r + 0.06}
                    width="0.88"
                    height="0.88"
                    rx="0.12"
                    fill="currentColor"
                  />
                ) : null
              )
            )}
          </svg>

          {scanSweep && (
            <div
              aria-hidden="true"
              className="qr-scan-line pointer-events-none absolute inset-x-1 top-0 h-0.5 rounded-full bg-accent"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="tabular-mono text-[11px] text-ink-muted" translate="no">
            ASSETLINK // QR TAG
          </div>
          <div
            className="mt-0.5 truncate font-display text-base font-semibold text-ink"
            translate="no"
          >
            {assetId.trim() || 'UNASSIGNED'}
          </div>
          <div
            className={`mt-2 inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${meta.toneClass}`}
          >
            <StatusIcon className="h-3 w-3" aria-hidden="true" />
            <span>{meta.label}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
