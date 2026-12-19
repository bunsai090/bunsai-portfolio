import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  AwardIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CopyIcon,
  FileTextIcon,
  LabIcon,
  LayersIcon,
  MailIcon,
  MapPinIcon,
  QrCodeIcon,
  SendIcon,
  ShieldCheckIcon,
  SparklesIcon,
  ZoomInIcon,
} from '@/components/icons/SolarIcons';
import { toast } from 'sonner';
import { AppLink, useRouter } from '@/context/RouterContext';
import { useCommand } from '@/context/CommandContext';
import { usePortfolio } from '@/context/PortfolioContext';
import type { CertificateItem, ProjectItem } from '@/data/portfolio';
import { LAB_ITEMS, type LabCategory, type LabItemMeta } from '@/data/labItems';
import { HeroWorkbenchCard } from '@/components/home/HeroWorkbenchCard';
import { GitHubActivityCard } from '@/components/home/GitHubActivityCard';
import { CurrentlyOnDeskCard } from '@/components/home/CurrentlyOnDeskCard';
import { CertificateLightbox } from '@/components/modals/CertificateLightbox';
import { ProjectDrawer } from '@/components/modals/ProjectDrawer';
import { PortraitLightbox, type ZoomPhoto } from '@/components/modals/PortraitLightbox';

const LAB_CATEGORIES: Array<'All' | LabCategory> = [
  'All',
  'UI Primitives',
  'Interactions',
  'Systems',
];

function getLabIcon(slug: LabItemMeta['slug']) {
  switch (slug) {
    case 'clip-path-tabs':
      return LayersIcon;
    case 'spring-dock':
      return SparklesIcon;
    case 'qr-asset-badge':
      return QrCodeIcon;
    case 'hold-to-confirm':
      return ShieldCheckIcon;
  }
}

export function HomePage() {
  const { getQueryParam, setQueryParam } = useRouter();
  const { openPass } = useCommand();
  const {
    profile,
    currentFocus,
    projects,
    experience,
    skillGroups,
    certificates,
    isHydratingInitial,
  } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const [zoomedPhoto, setZoomedPhoto] = useState<ZoomPhoto | null>(null);
  const [stackExpanded, setStackExpanded] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Contact form state
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [messageText, setMessageText] = useState('');
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const rawLabFilter = getQueryParam('labCat');
  const activeLabFilter: 'All' | LabCategory =
    rawLabFilter === 'Interactions' ||
    rawLabFilter === 'UI Primitives' ||
    rawLabFilter === 'Systems'
      ? rawLabFilter
      : 'All';

  const featuredProjects = useMemo(() => {
    const flagged = projects.filter((p) => p.featured);
    return flagged.length > 0 ? flagged : projects.slice(0, 3);
  }, [projects]);

  const filteredLabItems = useMemo(() => {
    if (activeLabFilter === 'All') return LAB_ITEMS;
    return LAB_ITEMS.filter((item) => item.category === activeLabFilter);
  }, [activeLabFilter]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      toast.success('Email copied to clipboard');
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      toast.error(`Clipboard unavailable. Reach me at ${profile.email}`);
    }
  };

  const handleContactSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors: typeof formErrors = {};
    if (!senderName.trim()) errors.name = 'Please enter your name.';
    if (!senderEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (messageText.trim().length < 10) {
      errors.message = 'Please include a short message (at least 10 characters).';
    }

    setFormErrors(errors);
    if (errors.name) {
      nameRef.current?.focus();
      return;
    }
    if (errors.email) {
      emailRef.current?.focus();
      return;
    }
    if (errors.message) {
      messageRef.current?.focus();
      return;
    }

    const subject = encodeURIComponent(
      `Portfolio Inquiry from ${senderName.trim()}`
    );
    const body = encodeURIComponent(
      `${messageText.trim()}\n\nReply to: ${senderName.trim()} (${senderEmail.trim()})`
    );
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    toast.success('Opening your email client with your message ready.');
  };

  return (
    <div className="space-y-14 sm:space-y-16">
      {/* Editorial Hero */}
      <section aria-labelledby="hero-name" className="pb-2">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <button
              type="button"
              onClick={() =>
                setZoomedPhoto({
                  src: profile.portraitHeroUrl,
                  alt: `Portrait of ${profile.fullName}`,
                  caption: `${profile.fullName} (${profile.handle})`,
                })
              }
              aria-label={`Zoom in on ${profile.fullName}'s profile picture`}
              className="group pressable relative h-28 w-28 shrink-0 cursor-zoom-in overflow-hidden rounded-2xl border border-border-strong sm:h-32 sm:w-32"
            >
              {isHydratingInitial ? (
                <div
                  aria-hidden="true"
                  className="h-full w-full animate-pulse bg-surface-raised"
                />
              ) : (
                <img
                  src={profile.portraitHeroUrl}
                  alt={`Portrait of ${profile.fullName}`}
                  width={136}
                  height={136}
                  fetchPriority="high"
                  className="atelier-img-zoom h-full w-full object-cover object-top"
                />
              )}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-1.5 bottom-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md border border-border-strong bg-canvas/85 text-ink opacity-0 transition-opacity duration-150 group-hover:opacity-100"
              >
                <ZoomInIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>

            <div className="max-w-xl">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h1
                  id="hero-name"
                  className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl"
                >
                  {profile.fullName}
                </h1>
                <span className="tabular-mono text-xs text-accent" translate="no">
                  {profile.handle}
                </span>
              </div>

              <p className="mt-1.5 text-sm font-medium text-ink-secondary">
                {profile.role}
              </p>

              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-ink-muted">
                <MapPinIcon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>{profile.location}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.educationShort}</span>
              </p>

              <p className="mt-3.5 max-w-[65ch] text-sm leading-relaxed text-ink-secondary">
                {profile.tagline}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="pressable inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:opacity-95"
                >
                  <FileTextIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View Resume</span>
                  <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="pressable inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface-raised"
                >
                  {copiedEmail ? (
                    <CheckCircleIcon className="h-3.5 w-3.5 text-status-live" aria-hidden="true" />
                  ) : (
                    <CopyIcon className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                  )}
                  <span>{copiedEmail ? 'Email copied' : 'Copy Email'}</span>
                </button>

                <AppLink
                  href="/lab"
                  className="pressable inline-flex items-center gap-1.5 rounded-xl border border-border bg-canvas px-3.5 py-2 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
                >
                  <LabIcon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Explore Craft Lab</span>
                </AppLink>

                <button
                  type="button"
                  onClick={openPass}
                  className="pressable inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
                >
                  <QrCodeIcon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Atelier Pass</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Asymmetric 2-Column Editorial Split */}
      <div className="grid grid-cols-1 gap-10 border-t border-border pt-10 lg:grid-cols-[1.55fr_1fr] lg:gap-12">
        {/* Left Narrative Column */}
        <div className="space-y-12 min-w-0">
          {/* About */}
          <section id="about" aria-labelledby="about-heading">
            <h2
              id="about-heading"
              className="font-display text-xl font-semibold text-ink"
            >
              About
            </h2>

            <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="max-w-[65ch] space-y-3.5 text-sm leading-relaxed text-ink-secondary">
                {profile.aboutParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-ink-muted">Interests:</span>
                  {profile.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-md border border-border bg-surface px-2 py-0.5 text-xs text-ink-secondary"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setZoomedPhoto({
                    src: profile.portraitAboutUrl,
                    alt: `${profile.shortName} holding a competition champion plaque`,
                    caption: `${profile.shortName} — ${profile.location}`,
                  })
                }
                aria-label={`Zoom in on ${profile.shortName}'s about photo`}
                className="group pressable relative h-24 w-24 shrink-0 cursor-zoom-in overflow-hidden rounded-xl border border-border sm:h-28 sm:w-28"
              >
                {isHydratingInitial ? (
                  <div
                    aria-hidden="true"
                    className="h-full w-full animate-pulse bg-surface-raised"
                  />
                ) : (
                  <img
                    src={profile.portraitAboutUrl}
                    alt={`${profile.shortName} holding a competition champion plaque`}
                    width={112}
                    height={112}
                    loading="lazy"
                    className="atelier-img-zoom h-full w-full object-cover object-top"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1.5 bottom-1.5 inline-flex h-5 w-5 items-center justify-center rounded-md border border-border-strong bg-canvas/85 text-ink opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                >
                  <ZoomInIcon className="h-3 w-3" aria-hidden="true" />
                </span>
              </button>
            </div>
          </section>

          {/* Selected Work */}
          <section id="work" aria-labelledby="work-heading" className="border-t border-border pt-10">
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="work-heading"
                className="font-display text-xl font-semibold text-ink"
              >
                Selected Work
              </h2>
              <AppLink
                href="/projects"
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-accent"
              >
                <span>View all {projects.length}</span>
                <ArrowRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </AppLink>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {featuredProjects.map((project, idx) => (
                <article
                  key={project.id}
                  className={`atelier-card atelier-card-interactive flex flex-col overflow-hidden ${
                    idx === 0 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="group flex h-full flex-col text-left focus-visible:outline-offset-[-2px]"
                  >
                    <div className="overflow-hidden border-b border-border bg-canvas/70">
                      <img
                        src={project.imageUrl}
                        alt={`Screenshot preview of ${project.title}`}
                        width={960}
                        height={540}
                        loading="lazy"
                        className={`atelier-img-zoom w-full object-cover object-top ${
                          idx === 0 ? 'aspect-[21/9]' : 'aspect-[16/10]'
                        }`}
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                          <span>{project.category}</span>
                          <span className="tabular-mono">{project.year}</span>
                        </div>
                        <h3 className="mt-1.5 font-display text-base font-semibold text-ink group-hover:text-accent">
                          {project.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                          {project.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        {project.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            translate="no"
                            className="rounded-md border border-border bg-canvas px-2 py-0.5 text-[11px] text-ink-muted"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.stack.length > 4 && (
                          <span className="tabular-mono text-[11px] text-ink-muted">
                            +{project.stack.length - 4}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </section>

          {/* Experience & Education Timeline */}
          <section
            id="experience"
            aria-labelledby="experience-heading"
            className="border-t border-border pt-10"
          >
            <h2
              id="experience-heading"
              className="font-display text-xl font-semibold text-ink"
            >
              Experience & Education
            </h2>

            <ol className="relative mt-6 space-y-6 border-l border-border pl-6">
              {experience.map((item) => (
                <li key={item.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-sm border ${
                      item.current
                        ? 'border-accent bg-accent'
                        : 'border-border-strong bg-canvas'
                    }`}
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="font-display text-sm font-semibold text-ink">
                      {item.role}
                    </h3>
                    <span className="tabular-mono text-xs text-ink-muted">
                      {item.period}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-ink-secondary">
                    {item.organization}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {item.summary}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Right Utility & Craft Column */}
        <aside className="space-y-8 min-w-0">
          {/* Signature Above-the-Fold Live Workbench */}
          <HeroWorkbenchCard />

          {/* Live GitHub Contributions Graph */}
          <GitHubActivityCard />

          {/* Currently on My Desk (Music, Build Log & Specs) */}
          <CurrentlyOnDeskCard />

          {/* Current Engineering Focus */}
          <section aria-labelledby="focus-heading" className="atelier-card p-5">
            <h2
              id="focus-heading"
              className="font-display text-base font-semibold text-ink"
            >
              Engineering Focus
            </h2>
            <div className="mt-4 space-y-4">
              {currentFocus.map((focus) => (
                <div key={focus.title} className="border-t border-border/70 pt-3 first:border-t-0 first:pt-0">
                  <h3 className="text-xs font-semibold text-ink">{focus.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {focus.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Technical Stack */}
          <section aria-labelledby="stack-heading" className="atelier-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2
                id="stack-heading"
                className="font-display text-base font-semibold text-ink"
              >
                Technical Stack
              </h2>
              <button
                type="button"
                onClick={() => setStackExpanded((prev) => !prev)}
                className="pressable inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-accent"
              >
                <span>{stackExpanded ? 'Show less' : 'Expand all'}</span>
                {stackExpanded ? (
                  <ChevronUpIcon className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDownIcon className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {skillGroups.map((group) => {
                const visible = stackExpanded ? group.items : group.items.slice(0, 5);
                const hiddenCount = group.items.length - visible.length;

                return (
                  <div key={group.category}>
                    <h3 className="text-xs font-medium text-ink-muted">
                      {group.category}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {visible.map((skill) => (
                        <span
                          key={skill}
                          translate="no"
                          className="rounded-md border border-border bg-canvas px-2.5 py-1 text-xs text-ink-secondary"
                        >
                          {skill}
                        </span>
                      ))}
                      {hiddenCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setStackExpanded(true)}
                          className="tabular-mono rounded-md border border-border bg-surface-raised px-2 py-1 text-xs text-accent hover:border-accent"
                        >
                          +{hiddenCount}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </aside>
      </div>

      {/* Craft Lab Showcase (Naphier-inspired inspectable UI primitives) */}
      <section
        id="lab"
        aria-labelledby="lab-heading"
        className="border-t border-border pt-10"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="lab-heading"
              className="font-display text-2xl font-semibold text-ink"
            >
              Craft Lab
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-ink-secondary">
              Interactive UI primitives and system components built from scratch—tweak live props and inspect clean TypeScript source.
            </p>
          </div>

          <AppLink
            href="/lab"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink-secondary hover:text-accent"
          >
            <span>Open full catalog</span>
            <ArrowRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
          </AppLink>
        </div>

        {/* Category Filter Pills synced to URL */}
        <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filter Craft Lab experiments">
          {LAB_CATEGORIES.map((category) => {
            const active = activeLabFilter === category;
            const count =
              category === 'All'
                ? LAB_ITEMS.length
                : LAB_ITEMS.filter((i) => i.category === category).length;

            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setQueryParam('labCat', category === 'All' ? null : category)
                }
                className={`pressable inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
                  active
                    ? 'border-accent bg-accent text-accent-ink font-semibold'
                    : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink'
                }`}
              >
                <span>{category}</span>
                <span className="tabular-mono opacity-75">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filteredLabItems.map((item) => {
            const Icon = getLabIcon(item.slug);
            return (
              <AppLink
                key={item.slug}
                href={`/lab/${item.slug}`}
                className="atelier-card atelier-card-interactive group flex items-start gap-4 p-4 sm:p-5"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-canvas text-accent">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-display text-base font-semibold text-ink group-hover:text-accent">
                      {item.title}
                    </h3>
                    <ArrowRightIcon
                      className="atelier-arrow-nudge h-4 w-4 shrink-0 text-ink-muted group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                    {item.summary}
                  </p>
                  <div className="tabular-mono mt-3 text-[11px] text-ink-muted">
                    {item.category} · {item.fileCount} {item.fileCount === 1 ? 'file' : 'files'}
                  </div>
                </div>
              </AppLink>
            );
          })}
        </div>
      </section>

      {/* Lower Split: Certifications & Direct Contact */}
      <div className="grid grid-cols-1 gap-10 border-t border-border pt-10 lg:grid-cols-[1.55fr_1fr] lg:gap-12">
        {/* Verified Certifications */}
        <section id="certificates" aria-labelledby="certs-heading" className="min-w-0">
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="certs-heading"
              className="font-display text-xl font-semibold text-ink"
            >
              Certifications
            </h2>
            <AppLink
              href="/certificates"
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-accent"
            >
              <span>View all {certificates.length}</span>
              <ArrowRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </AppLink>
          </div>

          <div className="mt-5 space-y-3">
            {certificates.slice(0, 4).map((cert) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => setSelectedCert(cert)}
                className="atelier-card atelier-card-interactive pressable group flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <AwardIcon
                    className="h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-semibold text-ink group-hover:text-accent">
                      {cert.title}
                    </div>
                    <div className="truncate text-xs text-ink-muted">
                      {cert.issuer}
                    </div>
                  </div>
                </div>
                <span className="tabular-mono shrink-0 text-xs text-ink-muted">
                  {cert.date}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Contact Form */}
        <section id="contact" aria-labelledby="contact-heading" className="min-w-0">
          <h2
            id="contact-heading"
            className="font-display text-xl font-semibold text-ink"
          >
            Get in Touch
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            Available for frontend freelance projects, internships, and collaborative builds.
          </p>

          <form
            onSubmit={handleContactSubmit}
            noValidate
            className="atelier-card mt-5 space-y-3.5 p-5"
          >
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-medium text-ink-secondary"
              >
                Name
              </label>
              <input
                ref={nameRef}
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Alex Rivera…"
                aria-invalid={Boolean(formErrors.name)}
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
              />
              {formErrors.name && (
                <p className="mt-1 text-xs text-accent" role="alert">
                  {formErrors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-medium text-ink-secondary"
              >
                Email
              </label>
              <input
                ref={emailRef}
                id="contact-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                spellCheck={false}
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="alex@company.com…"
                aria-invalid={Boolean(formErrors.email)}
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
              />
              {formErrors.email && (
                <p className="mt-1 text-xs text-accent" role="alert">
                  {formErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-medium text-ink-secondary"
              >
                Project or inquiry
              </label>
              <textarea
                ref={messageRef}
                id="contact-message"
                name="message"
                rows={3}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Tell me what we are building…"
                aria-invalid={Boolean(formErrors.message)}
                className="mt-1 w-full resize-y rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
              />
              {formErrors.message && (
                <p className="mt-1 text-xs text-accent" role="alert">
                  {formErrors.message}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="submit"
                className="pressable inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:opacity-95"
              >
                <SendIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Send via Email</span>
              </button>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink"
              >
                <MailIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy address</span>
              </button>
            </div>
          </form>
        </section>
      </div>

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
      <CertificateLightbox
        certificate={selectedCert}
        onClose={() => setSelectedCert(null)}
      />
      <PortraitLightbox
        photo={zoomedPhoto}
        onClose={() => setZoomedPhoto(null)}
      />
    </div>
  );
}
