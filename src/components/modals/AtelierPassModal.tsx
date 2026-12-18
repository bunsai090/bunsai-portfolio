import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { encode } from 'uqr';
import { toast } from 'sonner';
import { useCommand } from '@/context/CommandContext';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  CheckCircleIcon,
  CloseIcon,
  CopyIcon,
  MapPinIcon,
  QrCodeIcon,
  SaveIcon,
} from '@/components/icons/SolarIcons';

type PassMode = 'url' | 'vcard';

const CANONICAL_PORTFOLIO_URL = 'https://johnchristian-pink.vercel.app';

function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function splitName(fullName: string): { first: string; last: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { first: parts[0] ?? 'Developer', last: '' };
  const last = parts[parts.length - 1];
  const first = parts.slice(0, -1).join(' ');
  return { first, last };
}

function buildVCardPayload(
  input: {
    fullName: string;
    handle: string;
    role: string;
    phone: string;
    email: string;
    location: string;
    educationShort: string;
  },
  portfolioUrl: string,
  compact: boolean
): string {
  const { first, last } = splitName(input.fullName);
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${escapeVCard(input.fullName)}`,
    `N:${escapeVCard(last)};${escapeVCard(first)};;;`,
    `TITLE:${escapeVCard(input.role)}`,
    input.phone ? `TEL;TYPE=CELL:${input.phone.trim()}` : '',
    input.email ? `EMAIL;TYPE=INTERNET:${input.email.trim()}` : '',
    `URL:${portfolioUrl}`,
  ];

  if (!compact) {
    lines.push(
      `NICKNAME:${escapeVCard(input.handle)}`,
      `ADR;TYPE=HOME:;;${escapeVCard(input.location)};;;`,
      `NOTE:${escapeVCard(input.educationShort)}`
    );
  }

  lines.push('END:VCARD');
  return lines.filter(Boolean).join('\r\n');
}

export function AtelierPassModal() {
  const { isPassOpen, closePass } = useCommand();
  const { profile } = usePortfolio();

  const [rendered, setRendered] = useState(isPassOpen);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<PassMode>('url');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const portfolioUrl = useMemo(() => {
    if (typeof window === 'undefined') return CANONICAL_PORTFOLIO_URL;
    const host = window.location.hostname;
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return window.location.origin;
    }
    return CANONICAL_PORTFOLIO_URL;
  }, []);

  const qrPayload = useMemo(() => {
    if (mode === 'url') return portfolioUrl;
    return buildVCardPayload(profile, portfolioUrl, true);
  }, [mode, portfolioUrl, profile]);

  const qrResult = useMemo(
    () => encode(qrPayload, { ecc: 'M', border: 2 }),
    [qrPayload]
  );

  useEffect(() => {
    if (isPassOpen) {
      setRendered(true);
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setVisible(true);
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    setVisible(false);
    const timeout = window.setTimeout(() => {
      setRendered(false);
    }, 170);
    return () => window.clearTimeout(timeout);
  }, [isPassOpen]);

  useEffect(() => {
    if (!rendered) return;
    if (visible) {
      closeBtnRef.current?.focus();
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePass();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [rendered, visible, closePass]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(portfolioUrl);
      setCopiedUrl(true);
      toast.success('Portfolio link copied');
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      toast.error(`Clipboard unavailable. URL: ${portfolioUrl}`);
    }
  };

  const handleDownloadVCard = () => {
    const vcf = buildVCardPayload(profile, portfolioUrl, false);
    const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeSlug = profile.shortName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.href = url;
    link.download = `${safeSlug || 'bunsai'}-contact.vcf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success('Contact card (.vcf) downloaded');
  };

  if (!rendered || typeof document === 'undefined') return null;

  const displayHost = portfolioUrl.replace(/^https?:\/\//, '');

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="atelier-pass-title"
      style={{ overscrollBehavior: 'contain' }}
      className={`admin-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md ${
        visible ? 'is-open' : ''
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closePass();
      }}
    >
      <div
        className={`admin-modal-panel w-full max-w-sm overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-[0_32px_80px_rgba(0,0,0,0.62)] ${
          visible ? 'is-open' : ''
        }`}
      >
        {/* Top pass serial strip */}
        <div className="flex items-center justify-between gap-3 border-b border-border bg-canvas/85 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <QrCodeIcon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span
              id="atelier-pass-title"
              className="tabular-mono truncate text-[11px] font-semibold tracking-wider text-ink uppercase"
            >
              ATELIER PASS // 2026
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-status-live/35 bg-status-live/10 px-2 py-0.5 text-[10px] font-medium text-status-live">
              <span className="h-1.5 w-1.5 rounded-full bg-status-live" aria-hidden="true" />
              <span>Active</span>
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closePass}
              aria-label="Close Atelier Pass"
              className="pressable rounded-lg border border-border bg-surface p-1 text-ink-muted hover:border-border-strong hover:text-ink"
            >
              <CloseIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Identity Header */}
        <div className="flex items-center gap-3.5 border-b border-border px-5 py-4">
          <img
            src={profile.portraitHeroUrl}
            alt={profile.fullName}
            width={52}
            height={52}
            className="h-13 w-13 shrink-0 rounded-xl border border-border-strong object-cover object-top"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <h2 className="truncate font-display text-base font-bold text-ink">
                {profile.shortName}
              </h2>
              <span className="tabular-mono shrink-0 text-[11px] text-accent" translate="no">
                {profile.handle}
              </span>
            </div>
            <p className="truncate text-xs text-ink-secondary">{profile.role}</p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-ink-muted">
              <MapPinIcon className="h-3 w-3 shrink-0 text-accent" aria-hidden="true" />
              <span className="truncate">{profile.location}</span>
            </p>
          </div>
        </div>

        {/* Scannable QR Plate */}
        <div className="flex flex-col items-center bg-canvas/55 px-5 py-5">
          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Select QR pass mode"
            className="mb-4 inline-flex rounded-lg border border-border bg-surface p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'url'}
              onClick={() => setMode('url')}
              className={`pressable rounded-md px-3 py-1 text-[11px] font-medium ${
                mode === 'url'
                  ? 'bg-accent font-semibold text-accent-ink'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Portfolio Link
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'vcard'}
              onClick={() => setMode('vcard')}
              className={`pressable rounded-md px-3 py-1 text-[11px] font-medium ${
                mode === 'vcard'
                  ? 'bg-accent font-semibold text-accent-ink'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Quick Contact (vCard)
            </button>
          </div>

          {/* High-contrast Drafting Paper QR Card for reliable camera scanning */}
          <div className="relative rounded-2xl border border-border-strong bg-[#F6F3EC] p-3.5 shadow-[0_12px_30px_rgba(0,0,0,0.22)]">
            <svg
              viewBox={`0 0 ${qrResult.size} ${qrResult.size}`}
              className="h-48 w-48"
              shapeRendering="crispEdges"
              role="img"
              aria-label={
                mode === 'url'
                  ? `Scannable QR code linking to ${displayHost}`
                  : `Scannable vCard QR code for ${profile.fullName}`
              }
            >
              <rect width={qrResult.size} height={qrResult.size} fill="#F6F3EC" />
              {qrResult.data.map((row, r) =>
                row.map((filled, c) =>
                  filled ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c}
                      y={r}
                      width={1}
                      height={1}
                      fill="#171614"
                    />
                  ) : null
                )
              )}
            </svg>
          </div>

          <p className="tabular-mono mt-3 text-center text-[11px] text-ink-secondary" translate="no">
            {mode === 'url' ? displayHost : `${profile.email} · ${profile.phone}`}
          </p>
          <p className="mt-1 text-center text-[11px] text-ink-muted">
            {mode === 'url'
              ? 'Scan with any phone camera to open live portfolio'
              : 'Scan to add contact straight to phone address book'}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="grid grid-cols-2 gap-2.5 border-t border-border bg-surface px-4 py-3.5">
          <button
            type="button"
            onClick={handleDownloadVCard}
            className="pressable inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-accent-ink hover:opacity-95"
          >
            <SaveIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save Contact (.vcf)</span>
          </button>

          <button
            type="button"
            onClick={handleCopyUrl}
            className="pressable inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-strong bg-canvas px-3 py-2 text-xs font-medium text-ink hover:bg-surface-raised"
          >
            {copiedUrl ? (
              <CheckCircleIcon className="h-3.5 w-3.5 text-status-live" aria-hidden="true" />
            ) : (
              <CopyIcon className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            )}
            <span>{copiedUrl ? 'Link Copied' : 'Copy Link'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
