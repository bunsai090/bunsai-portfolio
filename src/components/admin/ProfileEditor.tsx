import { useEffect, useState, type FormEvent } from 'react';
import { LoaderIcon, PlusIcon, SaveIcon, TrashIcon } from '@/components/icons/SolarIcons';
import { toast } from 'sonner';
import { usePortfolio } from '@/context/PortfolioContext';
import type { DeskData, FocusItem, ProfileData, SocialLink } from '@/data/portfolio';
import { MediaUploadButton } from '@/components/admin/MediaUploadButton';

export function ProfileEditor() {
  const { profile, currentFocus, desk, saveProfile } = usePortfolio();
  const [form, setForm] = useState<ProfileData>(profile);
  const [focusItems, setFocusItems] = useState<FocusItem[]>(currentFocus);
  const [deskForm, setDeskForm] = useState<DeskData>(desk);
  const [interestsInput, setInterestsInput] = useState(profile.interests.join(', '));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(profile);
    setFocusItems(currentFocus);
    setDeskForm(desk);
    setInterestsInput(profile.interests.join(', '));
  }, [profile, currentFocus, desk]);

  const updateField = <K extends keyof ProfileData>(key: K, value: ProfileData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateDeskField = <K extends keyof DeskData>(key: K, value: DeskData[K]) => {
    setDeskForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleParagraphChange = (idx: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.aboutParagraphs];
      next[idx] = value;
      return { ...prev, aboutParagraphs: next };
    });
  };

  const handleSocialChange = (idx: number, key: keyof SocialLink, value: string) => {
    setForm((prev) => {
      const next = [...prev.socials];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, socials: next };
    });
  };

  const handleFocusChange = (idx: number, key: keyof FocusItem, value: string) => {
    setFocusItems((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [key]: value };
      return next;
    });
  };

  const persistProfile = async (
    nextForm: ProfileData,
    nextFocus: FocusItem[],
    nextDesk: DeskData,
    successMessage: string
  ) => {
    setSaving(true);
    try {
      const parsedInterests = interestsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const cleanedParagraphs = nextForm.aboutParagraphs
        .map((p) => p.trim())
        .filter(Boolean);
      const cleanedSocials = nextForm.socials.filter(
        (s) => s.label.trim() && s.href.trim()
      );
      const cleanedFocus = nextFocus.filter((f) => f.title.trim());

      await saveProfile(
        {
          ...nextForm,
          interests: parsedInterests,
          aboutParagraphs: cleanedParagraphs,
          socials: cleanedSocials,
        },
        cleanedFocus,
        {
          ...nextDesk,
          musicTrack: nextDesk.musicTrack.trim(),
          musicArtist: nextDesk.musicArtist.trim(),
          musicUrl: nextDesk.musicUrl.trim(),
          shippedNote: nextDesk.shippedNote.trim(),
          shippedAt: nextDesk.shippedAt.trim(),
          editorSetup: nextDesk.editorSetup.trim(),
          hardwareSetup: nextDesk.hardwareSetup.trim(),
          terminalShell: nextDesk.terminalShell.trim(),
        }
      );
      toast.success(successMessage);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save profile.';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await persistProfile(form, focusItems, deskForm, 'Profile, desk, and focus details saved');
  };

  const handlePortraitUploaded = async (
    field: 'portraitHeroUrl' | 'portraitAboutUrl' | 'resumeUrl',
    url: string,
    label: string
  ) => {
    const nextForm = { ...form, [field]: url };
    setForm(nextForm);
    await persistProfile(nextForm, focusItems, deskForm, `${label} saved to Supabase`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Profile Pictures (Top Visual Editor with Auto-Save) */}
      <section className="atelier-card p-5 sm:p-6">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Profile Pictures
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Upload a new JPG, PNG, WebP, or AVIF photo (max 5 MB) or paste a direct image URL. Uploaded photos save automatically.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-canvas/60 p-4">
            <div className="flex items-start gap-4">
              <img
                src={form.portraitHeroUrl}
                alt="Hero profile preview"
                width={88}
                height={88}
                className="h-22 w-22 shrink-0 rounded-xl border border-border-strong object-cover object-top"
              />
              <div className="min-w-0 flex-1 space-y-2.5">
                <div>
                  <div className="font-display text-sm font-semibold text-ink">
                    Main Hero Portrait
                  </div>
                  <p className="text-[11px] text-ink-muted">
                    Displayed beside your name at the top of the portfolio.
                  </p>
                </div>
                <MediaUploadButton
                  folder="portraits"
                  label="Change Hero Photo"
                  onUploaded={(url) =>
                    void handlePortraitUploaded('portraitHeroUrl', url, 'Hero portrait')
                  }
                />
              </div>
            </div>
            <div className="mt-3">
              <label htmlFor="prof-hero-img" className="block text-[11px] font-medium text-ink-muted">
                Hero Portrait URL
              </label>
              <input
                id="prof-hero-img"
                type="url"
                value={form.portraitHeroUrl}
                onChange={(e) => updateField('portraitHeroUrl', e.target.value)}
                className="tabular-mono mt-1 w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-ink"
              />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-canvas/60 p-4">
            <div className="flex items-start gap-4">
              <img
                src={form.portraitAboutUrl}
                alt="About section photo preview"
                width={88}
                height={88}
                className="h-22 w-22 shrink-0 rounded-xl border border-border-strong object-cover object-top"
              />
              <div className="min-w-0 flex-1 space-y-2.5">
                <div>
                  <div className="font-display text-sm font-semibold text-ink">
                    About Section Photo
                  </div>
                  <p className="text-[11px] text-ink-muted">
                    Displayed next to your biography in the About section.
                  </p>
                </div>
                <MediaUploadButton
                  folder="portraits"
                  label="Change About Photo"
                  onUploaded={(url) =>
                    void handlePortraitUploaded('portraitAboutUrl', url, 'About photo')
                  }
                />
              </div>
            </div>
            <div className="mt-3">
              <label htmlFor="prof-about-img" className="block text-[11px] font-medium text-ink-muted">
                About Photo URL
              </label>
              <input
                id="prof-about-img"
                type="url"
                value={form.portraitAboutUrl}
                onChange={(e) => updateField('portraitAboutUrl', e.target.value)}
                className="tabular-mono mt-1 w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-ink"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Identity & Role */}
      <section className="atelier-card p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-ink">
          Identity & Positioning
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-fullname" className="block text-xs font-medium text-ink-secondary">
              Full Name
            </label>
            <input
              id="prof-fullname"
              type="text"
              required
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="prof-shortname" className="block text-xs font-medium text-ink-secondary">
              Short Name (Footer)
            </label>
            <input
              id="prof-shortname"
              type="text"
              required
              value={form.shortName}
              onChange={(e) => updateField('shortName', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="prof-handle" className="block text-xs font-medium text-ink-secondary">
              Handle
            </label>
            <input
              id="prof-handle"
              type="text"
              value={form.handle}
              onChange={(e) => updateField('handle', e.target.value)}
              className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="prof-brand" className="block text-xs font-medium text-ink-secondary">
              Navbar Brand Mark
            </label>
            <input
              id="prof-brand"
              type="text"
              value={form.brand}
              onChange={(e) => updateField('brand', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prof-role" className="block text-xs font-medium text-ink-secondary">
              Role / Title
            </label>
            <input
              id="prof-role"
              type="text"
              value={form.role}
              onChange={(e) => updateField('role', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="prof-location" className="block text-xs font-medium text-ink-secondary">
              Location
            </label>
            <input
              id="prof-location"
              type="text"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="prof-edu" className="block text-xs font-medium text-ink-secondary">
              Education Summary
            </label>
            <input
              id="prof-edu"
              type="text"
              value={form.educationShort}
              onChange={(e) => updateField('educationShort', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="prof-availability" className="block text-xs font-medium text-ink-secondary">
              Availability Status
            </label>
            <input
              id="prof-availability"
              type="text"
              value={form.availability}
              onChange={(e) => updateField('availability', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="prof-timezone" className="block text-xs font-medium text-ink-secondary">
              IANA Time Zone
            </label>
            <input
              id="prof-timezone"
              type="text"
              value={form.timeZone}
              onChange={(e) => updateField('timeZone', e.target.value)}
              className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prof-tagline" className="block text-xs font-medium text-ink-secondary">
              Hero Tagline
            </label>
            <textarea
              id="prof-tagline"
              rows={2}
              value={form.tagline}
              onChange={(e) => updateField('tagline', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>
        </div>
      </section>

      {/* About & Interests */}
      <section className="atelier-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">
            About & Interests
          </h2>
          <button
            type="button"
            onClick={() =>
              updateField('aboutParagraphs', [...form.aboutParagraphs, ''])
            }
            className="pressable inline-flex items-center gap-1 rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
          >
            <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add paragraph</span>
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {form.aboutParagraphs.map((para, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <div className="flex-1">
                <label
                  htmlFor={`about-para-${idx}`}
                  className="block text-xs font-medium text-ink-muted"
                >
                  Paragraph {idx + 1}
                </label>
                <textarea
                  id={`about-para-${idx}`}
                  rows={3}
                  value={para}
                  onChange={(e) => handleParagraphChange(idx, e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
                />
              </div>
              {form.aboutParagraphs.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove paragraph ${idx + 1}`}
                  onClick={() =>
                    updateField(
                      'aboutParagraphs',
                      form.aboutParagraphs.filter((_, i) => i !== idx)
                    )
                  }
                  className="pressable mt-6 rounded-lg border border-border bg-canvas p-2 text-ink-muted hover:text-ink"
                >
                  <TrashIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}

          <div>
            <label htmlFor="prof-interests" className="block text-xs font-medium text-ink-secondary">
              Interests (comma-separated)
            </label>
            <input
              id="prof-interests"
              type="text"
              value={interestsInput}
              onChange={(e) => setInterestsInput(e.target.value)}
              placeholder="Music, Movies, Gaming, Anime…"
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>
        </div>
      </section>

      {/* Resume & Direct Contact */}
      <section className="atelier-card p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-ink">
          Resume & Direct Contact
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="prof-resume" className="block text-xs font-medium text-ink-secondary">
              Resume / CV PDF URL
            </label>
            <div className="mt-1 flex flex-wrap gap-2">
              <input
                id="prof-resume"
                type="url"
                value={form.resumeUrl}
                onChange={(e) => updateField('resumeUrl', e.target.value)}
                className="tabular-mono min-w-0 flex-1 rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
              />
              <MediaUploadButton
                folder="resume"
                accept="application/pdf"
                label="Upload PDF"
                onUploaded={(url) =>
                  void handlePortraitUploaded('resumeUrl', url, 'Resume PDF')
                }
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-email" className="block text-xs font-medium text-ink-secondary">
              Email Address
            </label>
            <input
              id="prof-email"
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-xs font-medium text-ink-secondary">
              Phone Number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>
        </div>
      </section>

      {/* Social Links */}
      <section className="atelier-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">
            Social Links
          </h2>
          <button
            type="button"
            onClick={() =>
              updateField('socials', [
                ...form.socials,
                { label: '', href: '', handle: '' },
              ])
            }
            className="pressable inline-flex items-center gap-1 rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
          >
            <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add social</span>
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {form.socials.map((social, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2.5 rounded-xl border border-border bg-canvas/60 p-3 sm:grid-cols-[1fr_1.6fr_1fr_auto]"
            >
              <div>
                <label
                  htmlFor={`social-label-${idx}`}
                  className="block text-[11px] text-ink-muted"
                >
                  Platform
                </label>
                <input
                  id={`social-label-${idx}`}
                  type="text"
                  value={social.label}
                  onChange={(e) => handleSocialChange(idx, 'label', e.target.value)}
                  placeholder="GitHub"
                  className="mt-1 w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor={`social-href-${idx}`}
                  className="block text-[11px] text-ink-muted"
                >
                  URL
                </label>
                <input
                  id={`social-href-${idx}`}
                  type="url"
                  value={social.href}
                  onChange={(e) => handleSocialChange(idx, 'href', e.target.value)}
                  placeholder="https://…"
                  className="tabular-mono mt-1 w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor={`social-handle-${idx}`}
                  className="block text-[11px] text-ink-muted"
                >
                  Handle
                </label>
                <input
                  id={`social-handle-${idx}`}
                  type="text"
                  value={social.handle}
                  onChange={(e) => handleSocialChange(idx, 'handle', e.target.value)}
                  placeholder="@bunsai"
                  className="mt-1 w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-ink"
                />
              </div>
              <button
                type="button"
                aria-label={`Remove ${social.label || 'social link'}`}
                onClick={() =>
                  updateField(
                    'socials',
                    form.socials.filter((_, i) => i !== idx)
                  )
                }
                className="pressable self-end rounded-md border border-border bg-surface p-2 text-ink-muted hover:text-ink"
              >
                <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Current Focus */}
      <section className="atelier-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">
            Engineering Focus
          </h2>
          <button
            type="button"
            onClick={() =>
              setFocusItems((prev) => [...prev, { title: '', detail: '' }])
            }
            className="pressable inline-flex items-center gap-1 rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
          >
            <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add focus</span>
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {focusItems.map((focus, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-xl border border-border bg-canvas/60 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`focus-title-${idx}`}
                  className="text-xs font-medium text-ink-secondary"
                >
                  Focus Title {idx + 1}
                </label>
                {focusItems.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove focus ${idx + 1}`}
                    onClick={() =>
                      setFocusItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="pressable rounded-md border border-border bg-surface p-1.5 text-ink-muted hover:text-ink"
                  >
                    <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
              <input
                id={`focus-title-${idx}`}
                type="text"
                value={focus.title}
                onChange={(e) => handleFocusChange(idx, 'title', e.target.value)}
                className="w-full rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-ink"
              />
              <label
                htmlFor={`focus-detail-${idx}`}
                className="block text-xs text-ink-muted"
              >
                Description
              </label>
              <textarea
                id={`focus-detail-${idx}`}
                rows={2}
                value={focus.detail}
                onChange={(e) => handleFocusChange(idx, 'detail', e.target.value)}
                className="w-full rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-ink"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Currently on My Desk & Music */}
      <section className="atelier-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Currently on My Desk &amp; Music
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Shown in the home sidebar: currently listening track, latest shipped changelog, and workstation specs.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary">
            <input
              type="checkbox"
              checked={deskForm.musicPlaying}
              onChange={(e) => updateDeskField('musicPlaying', e.target.checked)}
              className="accent-[var(--accent)]"
            />
            <span>Playing now</span>
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="desk-track" className="block text-xs font-medium text-ink-secondary">
              Track Title
            </label>
            <input
              id="desk-track"
              type="text"
              value={deskForm.musicTrack}
              onChange={(e) => updateDeskField('musicTrack', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="desk-artist" className="block text-xs font-medium text-ink-secondary">
              Artist
            </label>
            <input
              id="desk-artist"
              type="text"
              value={deskForm.musicArtist}
              onChange={(e) => updateDeskField('musicArtist', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="desk-music-url" className="block text-xs font-medium text-ink-secondary">
              Spotify / Music Link (optional)
            </label>
            <input
              id="desk-music-url"
              type="url"
              value={deskForm.musicUrl}
              onChange={(e) => updateDeskField('musicUrl', e.target.value)}
              placeholder="https://open.spotify.com/..."
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
            />
          </div>

          <div>
            <label htmlFor="desk-shipped-note" className="block text-xs font-medium text-ink-secondary">
              Latest Shipped Note
            </label>
            <input
              id="desk-shipped-note"
              type="text"
              value={deskForm.shippedNote}
              onChange={(e) => updateDeskField('shippedNote', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="desk-shipped-at" className="block text-xs font-medium text-ink-secondary">
              Shipped Date / Tag
            </label>
            <input
              id="desk-shipped-at"
              type="text"
              value={deskForm.shippedAt}
              onChange={(e) => updateDeskField('shippedAt', e.target.value)}
              placeholder="Dec 2026"
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="desk-editor" className="block text-xs font-medium text-ink-secondary">
              Editor / IDE
            </label>
            <input
              id="desk-editor"
              type="text"
              value={deskForm.editorSetup}
              onChange={(e) => updateDeskField('editorSetup', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
            />
          </div>

          <div>
            <label htmlFor="desk-hardware" className="block text-xs font-medium text-ink-secondary">
              System / Hardware
            </label>
            <input
              id="desk-hardware"
              type="text"
              value={deskForm.hardwareSetup}
              onChange={(e) => updateDeskField('hardwareSetup', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="desk-stack" className="block text-xs font-medium text-ink-secondary">
              Active Stack
            </label>
            <input
              id="desk-stack"
              type="text"
              value={deskForm.terminalShell}
              onChange={(e) => updateDeskField('terminalShell', e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="pressable inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-accent-ink hover:opacity-95 disabled:opacity-60"
        >
          {saving ? (
            <LoaderIcon className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <SaveIcon className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{saving ? 'Saving…' : 'Save Profile Changes'}</span>
        </button>
      </div>
    </form>
  );
}
