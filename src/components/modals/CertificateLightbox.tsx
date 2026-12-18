import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AwardIcon, CloseIcon } from '@/components/icons/SolarIcons';
import type { CertificateItem } from '@/data/portfolio';

interface CertificateLightboxProps {
  certificate: CertificateItem | null;
  onClose: () => void;
}

export function CertificateLightbox({
  certificate,
  onClose,
}: CertificateLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!certificate) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      lastFocusedRef.current?.focus();
    };
  }, [certificate, onClose]);

  if (!certificate || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      style={{ overscrollBehavior: 'contain' }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border-strong bg-surface shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div className="min-w-0">
            <h2
              id="cert-modal-title"
              className="font-display text-lg font-semibold text-ink"
            >
              {certificate.title}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
              <span>{certificate.issuer}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-mono text-ink-secondary">{certificate.date}</span>
              {certificate.credentialCode && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-mono" translate="no">
                    ID {certificate.credentialCode}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="pressable shrink-0 rounded-lg border border-border bg-canvas p-1.5 text-ink-secondary hover:border-border-strong hover:text-ink"
          >
            <CloseIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="bg-canvas/70 p-4 sm:p-6">
          <img
            src={certificate.imageUrl}
            alt={`${certificate.title} issued by ${certificate.issuer}`}
            width={1200}
            height={850}
            className="mx-auto max-h-[62dvh] w-auto rounded-lg border border-border object-contain"
          />
        </div>

        <div className="flex items-center gap-2.5 border-t border-border px-5 py-3.5 text-xs text-ink-secondary">
          <AwardIcon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <p>{certificate.description}</p>
        </div>
      </div>
    </div>,
    document.body
  );
}
