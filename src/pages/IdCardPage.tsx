import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AppLink } from '@/context/RouterContext';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  Atelier3DIdCard,
  AtelierIdCardBack,
  AtelierIdCardFront,
  buildVCardPayload,
  downloadVCardFile,
  getCanonicalSiteUrl,
} from '@/components/modals/AtelierIdCard';
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  CheckCircleIcon,
  CopyIcon,
  FileTextIcon,
  SaveIcon,
  SendIcon,
} from '@/components/icons/SolarIcons';

type QrMode = 'id' | 'portfolio' | 'vcard';
type DisplayMode = '3d' | 'split';

export function IdCardPage() {
  const { profile } = usePortfolio();
  const [qrMode, setQrMode] = useState<QrMode>('id');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('3d');
  const [flipped, setFlipped] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const siteUrl = useMemo(() => getCanonicalSiteUrl(), []);
  const idUrl = `${siteUrl}/id`;

  const qrPayload = useMemo(() => {
    if (qrMode === 'id') return idUrl;
    if (qrMode === 'portfolio') return siteUrl;
    return buildVCardPayload(profile, siteUrl, true);
  }, [qrMode, idUrl, siteUrl, profile]);

  const qrCaption = useMemo(() => {
    if (qrMode === 'id') return idUrl.replace(/^https?:\/\//, '');
    if (qrMode === 'portfolio') return siteUrl.replace(/^https?:\/\//, '');
    return profile.email;
  }, [qrMode, idUrl, siteUrl, profile.email]);

  const qrHref = qrMode === 'id' ? idUrl : qrMode === 'portfolio' ? siteUrl : undefined;

  const hireMailHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    `Hiring Inquiry — ${profile.fullName}`
  )}&body=${encodeURIComponent(
    `Hi ${profile.shortName},\n\nI scanned your Atelier ID card and would like to connect regarding an opportunity.\n`
  )}`;

  const handleCopyIdUrl = async () => {
    try {
      await navigator.clipboard.writeText(idUrl);
      setCopiedLink(true);
      toast.success('ID card link copied');
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      toast.error(`Clipboard unavailable. URL: ${idUrl}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <AppLink
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Full Portfolio</span>
          </AppLink>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
              Digital ID &amp; Hire Me Pass
            </h1>
            <span className="tabular-mono inline-flex items-center gap-1.5 rounded-full border border-accent/60 bg-accent/15 px-3 py-1 text-[11px] font-bold tracking-wider text-accent uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-status-live" aria-hidden="true" />
              <span>HIRE ME</span>
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
            Interactive 3D studio badge for {profile.fullName} ({profile.handle}). Move your cursor to tilt or click the card to flip for my QR code, phone number, email, GitHub, and LinkedIn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <div
            role="group"
            aria-label="Card presentation mode"
            className="inline-flex rounded-xl border border-border bg-surface p-1"
          >
            <button
              type="button"
              aria-pressed={displayMode === '3d'}
              onClick={() => setDisplayMode('3d')}
              className={`pressable rounded-lg px-3 py-1.5 text-xs font-medium ${
                displayMode === '3d'
                  ? 'bg-accent font-semibold text-accent-ink'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              3D Interactive
            </button>
            <button
              type="button"
              aria-pressed={displayMode === 'split'}
              onClick={() => setDisplayMode('split')}
              className={`pressable rounded-lg px-3 py-1.5 text-xs font-medium ${
                displayMode === 'split'
                  ? 'bg-accent font-semibold text-accent-ink'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Both Sides
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Select QR target"
            className="inline-flex rounded-xl border border-border bg-surface p-1"
          >
            {(
              [
                { id: 'id', label: 'ID (/id)' },
                { id: 'portfolio', label: 'Portfolio' },
                { id: 'vcard', label: 'vCard QR' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={qrMode === tab.id}
                onClick={() => {
                  setQrMode(tab.id);
                  if (displayMode === '3d') setFlipped(true);
                }}
                className={`pressable rounded-lg px-3 py-1.5 text-xs font-medium ${
                  qrMode === tab.id
                    ? 'bg-accent font-semibold text-accent-ink'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive 3D Card Stage or Side-by-Side Print View */}
      <section
        aria-label="Interactive Digital ID Card"
        className="atelier-card flex flex-col items-center justify-center gap-7 bg-canvas/55 p-6 sm:p-10"
      >
        {displayMode === '3d' ? (
          <Atelier3DIdCard
            profile={profile}
            qrPayload={qrPayload}
            qrCaption={qrCaption}
            qrHref={qrHref}
            flipped={flipped}
            onToggleFlip={() => setFlipped((prev) => !prev)}
            badgeText="HIRE ME"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-7 sm:flex-row sm:items-stretch sm:gap-8">
            <AtelierIdCardFront profile={profile} badgeText="HIRE ME" />
            <AtelierIdCardBack
              profile={profile}
              qrPayload={qrPayload}
              qrCaption={qrCaption}
              qrHref={qrHref}
            />
          </div>
        )}
      </section>

      {/* Recruiter Quick Actions */}
      <section className="atelier-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              Ready to Connect?
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Based in {profile.location} · {profile.educationShort}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={hireMailHref}
              className="pressable inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:opacity-95"
            >
              <SendIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hire Me (Email)</span>
            </a>

            <button
              type="button"
              onClick={() => {
                downloadVCardFile(profile, siteUrl);
                toast.success('Contact card (.vcf) downloaded');
              }}
              className="pressable inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface-raised"
            >
              <SaveIcon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Save Contact (.vcf)</span>
            </button>

            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="pressable inline-flex items-center gap-1.5 rounded-xl border border-border bg-canvas px-3.5 py-2 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
            >
              <FileTextIcon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>View Resume</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleCopyIdUrl}
              className="pressable inline-flex items-center gap-1.5 rounded-xl border border-border bg-canvas px-3.5 py-2 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
            >
              {copiedLink ? (
                <CheckCircleIcon className="h-3.5 w-3.5 text-status-live" aria-hidden="true" />
              ) : (
                <CopyIcon className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              )}
              <span>{copiedLink ? 'ID Link Copied' : 'Copy ID Link'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
