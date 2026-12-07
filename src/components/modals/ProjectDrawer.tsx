import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, FolderLock, X } from 'lucide-react';
import type { ProjectItem } from '@/data/portfolio';

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;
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
  }, [project, onClose]);

  if (!project || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      style={{ overscrollBehavior: 'contain' }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border-strong bg-surface shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div className="min-w-0">
            <h2
              id="project-modal-title"
              className="font-display text-xl font-semibold text-ink"
            >
              {project.title}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-mono">{project.year}</span>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="pressable shrink-0 rounded-lg border border-border bg-canvas p-1.5 text-ink-secondary hover:border-border-strong hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-border bg-canvas/65 p-4 sm:p-5">
          <img
            src={project.imageUrl}
            alt={`Interface preview of ${project.title}`}
            width={1200}
            height={720}
            className="aspect-[16/10] w-full rounded-xl border border-border object-cover object-top"
          />
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-ink-secondary">
            {project.summary}
          </p>

          <div>
            <h3 className="font-display text-sm font-semibold text-ink">
              Implementation Highlights
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-ink-secondary">
              {project.highlights.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-ink">
              Tech Stack
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  translate="no"
                  className="rounded-md border border-border bg-canvas px-2.5 py-1 text-xs text-ink-secondary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="pressable inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:opacity-95"
              >
                <span>Open GitHub Repository</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink-muted">
                <FolderLock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{project.repoLabel ?? 'Private Repository'}</span>
              </span>
            )}

            <button
              type="button"
              onClick={onClose}
              className="pressable rounded-lg border border-border bg-canvas px-3.5 py-2 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
