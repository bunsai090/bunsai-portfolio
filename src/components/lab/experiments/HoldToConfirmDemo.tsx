import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, ShieldCheck } from 'lucide-react';

interface HoldToConfirmDemoProps {
  holdMs?: number;
  label?: string;
}

export function HoldToConfirmDemo({
  holdMs = 1200,
  label = 'Hold to deploy build',
}: HoldToConfirmDemoProps) {
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearHoldTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startHold = () => {
    if (confirmed || holding) return;
    setHolding(true);
    clearHoldTimer();
    timerRef.current = window.setTimeout(() => {
      setConfirmed(true);
      setHolding(false);
      timerRef.current = null;
    }, holdMs);
  };

  const cancelHold = () => {
    clearHoldTimer();
    setHolding(false);
  };

  useEffect(() => {
    return () => clearHoldTimer();
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              startHold();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              cancelHold();
            }
          }}
          aria-pressed={confirmed}
          className="pressable relative inline-flex select-none items-center gap-2 overflow-hidden rounded-xl border border-border-strong bg-canvas px-5 py-2.5 text-sm font-medium text-ink"
        >
          <span className="relative z-10 inline-flex items-center gap-2">
            {confirmed ? (
              <Check className="h-4 w-4 text-status-live" strokeWidth={2} aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-4 w-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{confirmed ? 'Build deployed' : holding ? 'Keep holding…' : label}</span>
          </span>

          <span
            aria-hidden="true"
            style={{
              clipPath:
                confirmed || holding ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
              transition: holding
                ? `clip-path ${holdMs}ms linear`
                : 'clip-path 200ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
            className="pointer-events-none absolute inset-0 z-20 inline-flex items-center justify-center gap-2 bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink"
          >
            {confirmed ? (
              <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{confirmed ? 'Build deployed' : holding ? 'Keep holding…' : label}</span>
          </span>
        </button>

        {confirmed && (
          <button
            type="button"
            onClick={() => {
              clearHoldTimer();
              setConfirmed(false);
              setHolding(false);
            }}
            aria-label="Reset hold confirmation demo"
            className="pressable inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2.5 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      <p className="tabular-mono text-xs text-ink-muted">
        Hold {holdMs}ms linear · Release snaps back in 200ms
      </p>
    </div>
  );
}
