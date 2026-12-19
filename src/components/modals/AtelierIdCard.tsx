import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { encode } from 'uqr';
import type { ProfileData } from '@/data/portfolio';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  ArrowUpRightIcon,
  GithubBrandIcon,
  LinkedinBrandIcon,
  MailIcon,
  MapPinIcon,
  RotateCcwIcon,
} from '@/components/icons/SolarIcons';

export const CANONICAL_SITE_URL = 'https://johnchristian-pink.vercel.app';

export function getCanonicalSiteUrl(): string {
  if (typeof window === 'undefined') return CANONICAL_SITE_URL;
  const host = window.location.hostname;
  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    return window.location.origin;
  }
  return CANONICAL_SITE_URL;
}

export function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function splitName(fullName: string): { first: string; last: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { first: parts[0] ?? 'Developer', last: '' };
  const last = parts[parts.length - 1];
  const first = parts.slice(0, -1).join(' ');
  return { first, last };
}

export function buildVCardPayload(
  input: Pick<
    ProfileData,
    'fullName' | 'handle' | 'role' | 'phone' | 'email' | 'location' | 'educationShort'
  >,
  siteUrl: string,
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
    `URL:${siteUrl}`,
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

export function downloadVCardFile(profile: ProfileData, siteUrl: string) {
  const vcf = buildVCardPayload(profile, siteUrl, false);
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
}

interface AtelierIdCardFrontProps {
  profile: ProfileData;
  badgeText?: string;
  glossStyle?: { x: number; y: number; active: boolean };
  className?: string;
}

export function AtelierIdCardFront({
  profile,
  badgeText = 'HIRE ME',
  glossStyle,
  className = '',
}: AtelierIdCardFrontProps) {
  const { isHydratingInitial } = usePortfolio();
  return (
    <div
      className={`relative flex h-[472px] w-[304px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-[#D4A359]/45 bg-gradient-to-b from-[#18181c] via-[#121215] to-[#0d0d0f] px-5 py-5 text-center shadow-[0_24px_54px_rgba(0,0,0,0.58)] sm:h-[515px] sm:w-[324px] sm:py-6 ${className}`}
    >
      {/* Dynamic brushed-brass 3D specular gloss */}
      {glossStyle && (
        <div
          aria-hidden="true"
          style={{
            opacity: glossStyle.active ? 0.85 : 0,
            background: `radial-gradient(circle at ${glossStyle.x}% ${glossStyle.y}%, rgba(212,163,89,0.18), transparent 58%)`,
          }}
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
        />
      )}

      {/* Subtle geometric side facets inspired by luxury studio ID card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 top-16 h-24 w-14 rotate-12 rounded-xl border border-[#D4A359]/15 bg-[#1e1e24]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 bottom-24 h-24 w-14 -rotate-12 rounded-xl border border-[#D4A359]/15 bg-[#1e1e24]/45"
      />

      {/* Top gold chevron accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2"
      >
        <svg width="76" height="18" viewBox="0 0 76 18" fill="none">
          <path
            d="M4 0L38 14L72 0"
            stroke="#D4A359"
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Top Brand Header */}
      <div className="relative z-10 flex flex-col items-center pt-1">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-[#D4A359] text-[10px] font-bold text-[#10100F]"
          >
            B
          </span>
          <span
            translate="no"
            className="font-display text-base font-bold tracking-tight text-[#D4A359]"
          >
            {profile.brand.toUpperCase()}
          </span>
        </div>
        <span className="tabular-mono mt-0.5 text-[9px] tracking-[0.22em] text-[#b9b4a8] uppercase">
          FRONTEND &amp; SYSTEMS DEV
        </span>
      </div>

      {/* Gold-framed Portrait */}
      <div className="relative z-10 my-1">
        <div className="rounded-2xl border-2 border-[#D4A359] bg-[#1a1a1f] p-1 shadow-[0_10px_28px_rgba(212,163,89,0.2)]">
          {isHydratingInitial ? (
            <div
              aria-hidden="true"
              className="h-28 w-28 animate-pulse rounded-xl bg-[#24242a] sm:h-34 sm:w-34"
            />
          ) : (
            <img
              src={profile.portraitHeroUrl}
              alt={profile.fullName}
              width={140}
              height={140}
              className="h-28 w-28 rounded-xl object-cover object-top sm:h-34 sm:w-34"
            />
          )}
        </div>

        {/* HIRE ME pill */}
        <div className="mt-3.5 flex justify-center">
          <span className="tabular-mono inline-flex items-center gap-1.5 rounded-full border border-[#D4A359]/75 bg-[#D4A359]/15 px-3.5 py-0.5 text-[10px] font-bold tracking-[0.18em] text-[#D4A359] uppercase">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#58b87c]"
            />
            <span>{badgeText}</span>
          </span>
        </div>
      </div>

      {/* Name, Title & Metadata */}
      <div className="relative z-10 w-full space-y-3 pb-1">
        <div>
          <h3 className="font-display text-xl font-bold leading-tight tracking-tight text-[#D4A359]">
            {profile.shortName}
          </h3>
          <p className="mt-0.5 text-xs italic text-[#f3f1ec]/85">
            Frontend Developer · BS InfoTech
          </p>
        </div>

        <div className="tabular-mono mx-auto max-w-[240px] space-y-1.5 border-t border-[#D4A359]/20 pt-3 text-[10px] text-[#b9b4a8]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#9e998e]">HANDLE</span>
            <span className="text-[#f3f1ec]" translate="no">
              {profile.handle}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#9e998e]">EDUCATION</span>
            <span className="text-[#f3f1ec]">BS InfoTech · ZPPSU</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#9e998e]">STATUS</span>
            <span className="text-[#58b87c]">OPEN TO WORK</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#9e998e]">VALID</span>
            <span className="text-[#f3f1ec]">2026 – 2027</span>
          </div>
        </div>
      </div>

      {/* Bottom gold chevron accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2"
      >
        <svg width="76" height="18" viewBox="0 0 76 18" fill="none">
          <path
            d="M4 18L38 4L72 18"
            stroke="#D4A359"
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}

interface AtelierIdCardBackProps {
  profile: ProfileData;
  qrPayload: string;
  qrCaption: string;
  qrHref?: string;
  glossStyle?: { x: number; y: number; active: boolean };
  className?: string;
}

export function AtelierIdCardBack({
  profile,
  qrPayload,
  qrCaption,
  qrHref,
  glossStyle,
  className = '',
}: AtelierIdCardBackProps) {
  const qrResult = useMemo(
    () => encode(qrPayload, { ecc: 'M', border: 2 }),
    [qrPayload]
  );

  const githubSocial = profile.socials.find((s) =>
    s.label.toLowerCase().includes('github')
  );
  const linkedinSocial = profile.socials.find((s) =>
    s.label.toLowerCase().includes('linkedin')
  );

  return (
    <div
      className={`relative flex h-[472px] w-[304px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-[#D4A359]/45 bg-gradient-to-b from-[#18181c] via-[#121215] to-[#0d0d0f] px-4 py-4 text-center shadow-[0_24px_54px_rgba(0,0,0,0.58)] sm:h-[515px] sm:w-[324px] sm:px-5 sm:py-5 ${className}`}
    >
      {/* Dynamic brushed-brass 3D specular gloss */}
      {glossStyle && (
        <div
          aria-hidden="true"
          style={{
            opacity: glossStyle.active ? 0.85 : 0,
            background: `radial-gradient(circle at ${glossStyle.x}% ${glossStyle.y}%, rgba(212,163,89,0.18), transparent 58%)`,
          }}
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
        />
      )}

      {/* Subtle gold angled corner accents matching reference card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -left-6 h-18 w-14 rotate-[28deg] rounded-xl border border-[#D4A359]/45 bg-[#1b1b21]/50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-3 h-3.5 w-3.5 border-t border-r border-[#D4A359]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 h-3.5 w-3.5 border-b border-l border-[#D4A359]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -bottom-6 h-18 w-14 rotate-[28deg] rounded-xl border border-[#D4A359]/45 bg-[#1b1b21]/50"
      />

      {/* Scannable QR Plate */}
      <div className="relative z-10 flex flex-col items-center pt-1">
        <div className="rounded-xl border border-[#D4A359]/45 bg-[#F6F3EC] p-2 shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
          <svg
            viewBox={`0 0 ${qrResult.size} ${qrResult.size}`}
            className="h-24 w-24 sm:h-30 sm:w-30"
            shapeRendering="crispEdges"
            role="img"
            aria-label={`Scannable QR code for ${qrCaption}`}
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

        {qrHref ? (
          <a
            href={qrHref}
            target="_blank"
            rel="noreferrer noopener"
            onClick={(e) => e.stopPropagation()}
            translate="no"
            className="tabular-mono mt-2 inline-flex max-w-[245px] items-center gap-1 truncate text-[11px] font-medium text-[#D4A359] hover:underline"
          >
            <span className="truncate">{qrCaption}</span>
            <ArrowUpRightIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <p
            translate="no"
            className="tabular-mono mt-2 max-w-[245px] truncate text-[11px] font-medium text-[#f3f1ec]"
          >
            {qrCaption}
          </p>
        )}
      </div>

      {/* Full Contact & Social Directory */}
      <div className="relative z-10 w-full space-y-2 border-t border-[#D4A359]/20 pt-3 text-left">
        <a
          href={`tel:${profile.phone.replace(/\s+/g, '')}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-between gap-2 rounded-lg border border-[#2a2925] bg-[#16161a]/90 px-2.5 py-1.5 text-[11px] text-[#f3f1ec] transition-colors hover:border-[#D4A359]/50"
        >
          <span className="tabular-mono text-[10px] text-[#9e998e]">PHONE</span>
          <span className="tabular-mono truncate font-medium">{profile.phone}</span>
        </a>

        <a
          href={`mailto:${profile.email}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-between gap-2 rounded-lg border border-[#2a2925] bg-[#16161a]/90 px-2.5 py-1.5 text-[11px] text-[#f3f1ec] transition-colors hover:border-[#D4A359]/50"
        >
          <span className="inline-flex items-center gap-1 text-[10px] text-[#9e998e]">
            <MailIcon className="h-3 w-3 text-[#D4A359]" aria-hidden="true" />
            <span>EMAIL</span>
          </span>
          <span className="truncate font-medium">{profile.email}</span>
        </a>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#2a2925] bg-[#16161a]/75 px-2.5 py-1.5 text-[11px] text-[#b9b4a8]">
          <span className="inline-flex items-center gap-1 text-[10px] text-[#9e998e]">
            <MapPinIcon className="h-3 w-3 text-[#D4A359]" aria-hidden="true" />
            <span>BASE</span>
          </span>
          <span className="truncate">
            {profile.district ? `${profile.district}` : profile.location}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-0.5">
          {githubSocial && (
            <a
              href={githubSocial.href}
              target="_blank"
              rel="noreferrer noopener"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2a2925] bg-[#16161a]/90 px-2 py-1.5 text-[11px] font-medium text-[#f3f1ec] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
            >
              <GithubBrandIcon className="h-3.5 w-3.5 shrink-0 text-[#D4A359]" aria-hidden="true" />
              <span className="truncate">GitHub</span>
            </a>
          )}

          {linkedinSocial && (
            <a
              href={linkedinSocial.href}
              target="_blank"
              rel="noreferrer noopener"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2a2925] bg-[#16161a]/90 px-2 py-1.5 text-[11px] font-medium text-[#f3f1ec] transition-colors hover:border-[#D4A359]/60 hover:text-[#D4A359]"
            >
              <LinkedinBrandIcon className="h-3.5 w-3.5 shrink-0 text-[#D4A359]" aria-hidden="true" />
              <span className="truncate">LinkedIn</span>
            </a>
          )}
        </div>
      </div>

      {/* Bottom Hire Me Pitch */}
      <div className="relative z-10 w-full border-t border-[#D4A359]/20 pt-2.5 text-center">
        <p className="text-[10.5px] leading-snug text-[#b9b4a8]">
          Building React UI &amp; full-stack systems.{' '}
          <span className="font-semibold text-[#D4A359]">Hire me</span> for dev, freelance, or internship roles.
        </p>
      </div>
    </div>
  );
}

interface Atelier3DIdCardProps {
  profile: ProfileData;
  qrPayload: string;
  qrCaption: string;
  qrHref?: string;
  flipped: boolean;
  onToggleFlip: () => void;
  badgeText?: string;
}

export function Atelier3DIdCard({
  profile,
  qrPayload,
  qrCaption,
  qrHref,
  flipped,
  onToggleFlip,
  badgeText = 'HIRE ME',
}: Atelier3DIdCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, active: false });
  const [gloss, setGloss] = useState({ x: 50, y: 35, active: false });
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const rotateY = (px - 0.5) * 18;
    const rotateX = (0.5 - py) * 14;
    setTilt({ x: rotateX, y: rotateY, active: true });
    setGloss({
      x: (flipped ? 1 - px : px) * 100,
      y: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0, active: false });
    setGloss((prev) => ({ ...prev, active: false }));
  };

  const transformValue = reduceMotion
    ? `rotateY(${flipped ? 180 : 0}deg)`
    : `rotateX(${tilt.x.toFixed(2)}deg) rotateY(${((flipped ? 180 : 0) + tilt.y).toFixed(2)}deg)`;

  return (
    <div className="flex flex-col items-center gap-3.5">
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={onToggleFlip}
        title="Click card to flip between Front & Back"
        className="atelier-id-scene h-[472px] w-[304px] cursor-pointer select-none sm:h-[515px] sm:w-[324px]"
      >
        <div
          style={{ transform: transformValue }}
          className={`atelier-id-card-3d h-full w-full ${
            tilt.active ? 'is-tilting' : ''
          }`}
        >
          <div
            aria-hidden={flipped}
            className={`atelier-id-face ${
              flipped ? 'is-hidden pointer-events-none' : 'is-active pointer-events-auto'
            }`}
          >
            <AtelierIdCardFront
              profile={profile}
              badgeText={badgeText}
              glossStyle={reduceMotion ? undefined : gloss}
            />
          </div>

          <div
            aria-hidden={!flipped}
            className={`atelier-id-face atelier-id-face-back ${
              flipped ? 'is-active pointer-events-auto' : 'is-hidden pointer-events-none'
            }`}
          >
            <AtelierIdCardBack
              profile={profile}
              qrPayload={qrPayload}
              qrCaption={qrCaption}
              qrHref={qrHref}
              glossStyle={reduceMotion ? undefined : gloss}
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleFlip}
        className="pressable inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-accent/60 hover:text-ink"
      >
        <RotateCcwIcon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        <span>
          {flipped ? 'Flip to Front (Photo & Hire Me)' : 'Flip to Back (QR, Phone, GitHub & LinkedIn)'}
        </span>
      </button>
    </div>
  );
}
