import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from '@/components/icons/SolarIcons';

export interface ZoomPhoto {
  src: string;
  alt: string;
  caption: string;
}

interface PortraitLightboxProps {
  photo: ZoomPhoto | null;
  onClose: () => void;
}

export function PortraitLightbox({ photo, onClose }: PortraitLightboxProps) {
  const [activePhoto, setActivePhoto] = useState<ZoomPhoto | null>(photo);
  const [rendered, setRendered] = useState(Boolean(photo));
  const [visible, setVisible] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (photo) {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      setActivePhoto(photo);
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
      setActivePhoto(null);
      lastFocusedRef.current?.focus();
    }, 180);
    return () => window.clearTimeout(timeout);
  }, [photo]);

  useEffect(() => {
    if (!rendered) return;
    if (visible) {
      closeBtnRef.current?.focus();
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [rendered, visible, onClose]);

  if (!rendered || !activePhoto || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activePhoto.caption}
      style={{ overscrollBehavior: 'contain' }}
      className={`admin-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-md sm:p-6 ${
        visible ? 'is-open' : ''
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <figure
        className={`portrait-zoom-panel inline-flex max-h-[90dvh] max-w-[92vw] flex-col overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-[0_32px_80px_rgba(0,0,0,0.65)] ${
          visible ? 'is-open' : ''
        }`}
      >
        <div className="flex min-h-0 flex-1 items-center justify-center p-2 sm:p-2.5">
          <img
            src={activePhoto.src}
            alt={activePhoto.alt}
            onClick={onClose}
            className="block max-h-[78dvh] w-auto max-w-[min(86vw,540px)] cursor-zoom-out rounded-xl object-contain"
          />
        </div>

        <figcaption className="flex shrink-0 items-center justify-between gap-4 border-t border-border px-4 py-2.5">
          <span className="truncate text-xs font-medium text-ink-secondary">
            {activePhoto.caption}
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close zoomed portrait"
            className="pressable inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink-muted hover:border-border-strong hover:text-ink"
          >
            <CloseIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </figcaption>
      </figure>
    </div>,
    document.body
  );
}
