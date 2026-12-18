import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { useCommand } from '@/context/CommandContext';
import { usePortfolio } from '@/context/PortfolioContext';
import { useRouter } from '@/context/RouterContext';
import {
  Atelier3DIdCard,
  buildVCardPayload,
  downloadVCardFile,
  getCanonicalSiteUrl,
} from '@/components/modals/AtelierIdCard';
import {
  ArrowUpRightIcon,
  CheckCircleIcon,
  CloseIcon,
  CopyIcon,
  QrCodeIcon,
  SaveIcon,
} from '@/components/icons/SolarIcons';

type PassMode = 'id' | 'url' | 'vcard';

export function AtelierPassModal() {
  const { isPassOpen, closePass } = useCommand();
  const { profile } = usePortfolio();
  const { navigate } = useRouter();

  const [rendered, setRendered] = useState(isPassOpen);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<PassMode>('id');
  const [flipped, setFlipped] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const siteUrl = useMemo(() => getCanonicalSiteUrl(), []);
  const idUrl = `${siteUrl}/id`;

  const qrPayload = useMemo(() => {
    if (mode === 'id') return idUrl;
    if (mode === 'url') return siteUrl;
    return buildVCardPayload(profile, siteUrl, true);
  }, [mode, idUrl, siteUrl, profile]);

  const qrCaption = useMemo(() => {
    if (mode === 'id') return idUrl.replace(/^https?:\/\//, '');
    if (mode === 'url') return siteUrl.replace(/^https?:\/\//, '');
    return profile.email;
  }, [mode, idUrl, siteUrl, profile.email]);

  const qrHref = mode === 'id' ? idUrl : mode === 'url' ? siteUrl : undefined;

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
    const targetUrl = mode === 'url' ? siteUrl : idUrl;
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopiedUrl(true);
      toast.success('ID card link copied');
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      toast.error(`Clipboard unavailable. URL: ${targetUrl}`);
    }
  };

  if (!rendered || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="atelier-pass-title"
      style={{ overscrollBehavior: 'contain' }}
      className={`admin-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-5 ${
        visible ? 'is-open' : ''
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closePass();
      }}
    >
      <div
        className={`admin-modal-panel flex max-h-[94dvh] w-full max-w-[460px] flex-col overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-[0_32px_80px_rgba(0,0,0,0.68)] ${
          visible ? 'is-open' : ''
        }`}
      >
        {/* Top Modal Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-canvas/85 px-4 py-3">
          <div className="flex items-center gap-2">
            <QrCodeIcon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span
              id="atelier-pass-title"
              className="tabular-mono text-[11px] font-semibold tracking-wider text-ink uppercase"
            >
              ATELIER 3D ID // HIRE ME
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div
              role="tablist"
              aria-label="Select QR target"
              className="inline-flex rounded-lg border border-border bg-surface p-0.5"
            >
              {(
                [
                  { id: 'id', label: 'ID' },
                  { id: 'url', label: 'Site' },
                  { id: 'vcard', label: 'vCard' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.id}
                  onClick={() => {
                    setMode(tab.id);
                    setFlipped(true);
                  }}
                  className={`pressable rounded-md px-2 py-1 text-[11px] font-medium ${
                    mode === tab.id
                      ? 'bg-accent font-semibold text-accent-ink'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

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

        {/* Interactive 3D Flippable ID Card Stage */}
        <div className="flex flex-col items-center overflow-y-auto bg-canvas/55 px-4 py-5">
          <Atelier3DIdCard
            profile={profile}
            qrPayload={qrPayload}
            qrCaption={qrCaption}
            qrHref={qrHref}
            flipped={flipped}
            onToggleFlip={() => setFlipped((prev) => !prev)}
            badgeText="HIRE ME"
          />
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-4 py-3">
          <button
            type="button"
            onClick={() => {
              closePass();
              navigate('/id');
            }}
            className="pressable inline-flex items-center gap-1 rounded-xl border border-border bg-canvas px-2.5 py-2 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
          >
            <span>Open /id</span>
            <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="pressable inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-canvas px-2.5 py-2 text-xs font-medium text-ink hover:bg-surface-raised"
            >
              {copiedUrl ? (
                <CheckCircleIcon className="h-3.5 w-3.5 text-status-live" aria-hidden="true" />
              ) : (
                <CopyIcon className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              )}
              <span>{copiedUrl ? 'Copied' : 'Copy Link'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                downloadVCardFile(profile, siteUrl);
                toast.success('Contact card (.vcf) downloaded');
              }}
              className="pressable inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-accent-ink hover:opacity-95"
            >
              <SaveIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save .vcf</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
