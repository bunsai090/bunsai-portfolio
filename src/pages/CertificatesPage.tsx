import { useState } from 'react';
import { ArrowLeft, Award } from 'lucide-react';
import { AppLink } from '@/context/RouterContext';
import { usePortfolio } from '@/context/PortfolioContext';
import type { CertificateItem } from '@/data/portfolio';
import { CertificateLightbox } from '@/components/modals/CertificateLightbox';

export function CertificatesPage() {
  const { certificates } = usePortfolio();
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <AppLink
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Back to Overview</span>
        </AppLink>

        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink">
          Certifications & Training
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
          Chronological record of verified workshops, industry OJT completion, Cisco networking coursework, and TESDA NCII certification.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {certificates.map((cert) => (
          <button
            key={cert.id}
            type="button"
            onClick={() => setActiveCert(cert)}
            className="atelier-card atelier-card-interactive pressable group flex flex-col overflow-hidden text-left"
          >
            <div className="overflow-hidden border-b border-border bg-canvas/70">
              <img
                src={cert.imageUrl}
                alt={`${cert.title} certificate preview`}
                width={900}
                height={620}
                loading="lazy"
                className="atelier-img-zoom aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
                    <span className="truncate">{cert.issuer}</span>
                  </span>
                  <span className="tabular-mono shrink-0">{cert.date}</span>
                </div>

                <h2 className="mt-2 font-display text-base font-semibold text-ink group-hover:text-accent">
                  {cert.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {cert.description}
                </p>
              </div>

              {cert.credentialCode && (
                <div className="tabular-mono mt-3 text-[11px] text-ink-muted" translate="no">
                  Credential ID: {cert.credentialCode}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      <CertificateLightbox
        certificate={activeCert}
        onClose={() => setActiveCert(null)}
      />
    </div>
  );
}
