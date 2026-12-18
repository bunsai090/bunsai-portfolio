import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  CERTIFICATES,
  CURRENT_FOCUS,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  type CertificateItem,
  type ExperienceItem,
  type FocusItem,
  type ProfileData,
  type ProjectItem,
  type SkillGroup,
  type SocialLink,
} from '@/data/portfolio';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value?: string | null): value is string {
  return Boolean(value && UUID_REGEX.test(value));
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item)).filter(Boolean);
}

function safeHref(raw: unknown): string {
  const value = String(raw ?? '').trim();
  if (!value) return '';
  if (value.startsWith('/')) return value;
  const lower = value.toLowerCase();
  if (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:')
  ) {
    return value;
  }
  return '';
}

function asSocialArray(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      label: String(item.label ?? ''),
      href: safeHref(item.href),
      handle: String(item.handle ?? ''),
    }))
    .filter((item) => item.label && item.href);
}

function asFocusArray(value: unknown): FocusItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      title: String(item.title ?? ''),
      detail: String(item.detail ?? ''),
    }))
    .filter((item) => item.title);
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

interface PortfolioContextValue {
  profile: ProfileData;
  currentFocus: FocusItem[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  skillGroups: SkillGroup[];
  certificates: CertificateItem[];
  loading: boolean;
  source: 'supabase' | 'fallback';
  hasDatabaseData: boolean;
  refresh: () => Promise<void>;
  saveProfile: (nextProfile: ProfileData, nextFocus: FocusItem[]) => Promise<void>;
  saveProject: (project: Omit<ProjectItem, 'id'> & { id?: string }) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  saveExperience: (item: Omit<ExperienceItem, 'id'> & { id?: string }) => Promise<void>;
  deleteExperience: (id: string) => Promise<void>;
  saveSkillGroup: (group: Omit<SkillGroup, 'id'> & { id?: string }) => Promise<void>;
  deleteSkillGroup: (id: string) => Promise<void>;
  saveCertificate: (cert: Omit<CertificateItem, 'id'> & { id?: string }) => Promise<void>;
  deleteCertificate: (id: string) => Promise<void>;
  seedDefaultsToSupabase: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ProfileData>(PROFILE);
  const [currentFocus, setCurrentFocus] = useState<FocusItem[]>(CURRENT_FOCUS);
  const [projects, setProjects] = useState<ProjectItem[]>(PROJECTS);
  const [experience, setExperience] = useState<ExperienceItem[]>(EXPERIENCE);
  const [skillGroups, setSkillGroups] = useState<SkillGroup[]>(SKILL_GROUPS);
  const [certificates, setCertificates] = useState<CertificateItem[]>(CERTIFICATES);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [hasDatabaseData, setHasDatabaseData] = useState<boolean>(false);

  const refresh = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) {
      setLoading(false);
      setHasDatabaseData(false);
      return;
    }

    setLoading(true);
    try {
      const [profileRes, projectsRes, expRes, skillsRes, certsRes] = await Promise.all([
        supabase.from('site_profile').select('*').eq('id', 1).maybeSingle(),
        supabase.from('projects').select('*').order('sort_order', { ascending: true }),
        supabase.from('experiences').select('*').order('sort_order', { ascending: true }),
        supabase.from('skill_groups').select('*').order('sort_order', { ascending: true }),
        supabase.from('certificates').select('*').order('sort_order', { ascending: true }),
      ]);

      let anyDbRows = false;

      if (!profileRes.error && profileRes.data) {
        anyDbRows = true;
        const row = profileRes.data;
        setProfile({
          fullName: String(row.full_name ?? PROFILE.fullName),
          shortName: String(row.short_name ?? PROFILE.shortName),
          handle: String(row.handle ?? PROFILE.handle),
          brand: String(row.brand ?? PROFILE.brand),
          role: String(row.role ?? PROFILE.role),
          location: String(row.location ?? PROFILE.location),
          district: String(row.district ?? PROFILE.district),
          timeZone: String(row.time_zone ?? PROFILE.timeZone),
          educationShort: String(row.education_short ?? PROFILE.educationShort),
          availability: String(row.availability ?? PROFILE.availability),
          tagline: String(row.tagline ?? PROFILE.tagline),
          aboutParagraphs: asStringArray(row.about_paragraphs),
          interests: asStringArray(row.interests),
          portraitHeroUrl:
            safeHref(row.portrait_hero_url) || PROFILE.portraitHeroUrl,
          portraitAboutUrl:
            safeHref(row.portrait_about_url) || PROFILE.portraitAboutUrl,
          resumeUrl:
            (() => {
              const dbResume = safeHref(row.resume_url);
              if (
                !dbResume ||
                dbResume.includes('John_Christian_R_Saporno_Developer%20CV%20MAIN')
              ) {
                return PROFILE.resumeUrl;
              }
              return dbResume;
            })(),
          email: String(row.email ?? PROFILE.email),
          phone: String(row.phone ?? PROFILE.phone),
          socials: asSocialArray(row.socials),
        });
        const focusList = asFocusArray(row.current_focus);
        setCurrentFocus(focusList.length > 0 ? focusList : CURRENT_FOCUS);
      } else {
        setProfile(PROFILE);
        setCurrentFocus(CURRENT_FOCUS);
      }

      if (!projectsRes.error && projectsRes.data && projectsRes.data.length > 0) {
        anyDbRows = true;
        setProjects(
          projectsRes.data.map((row) => ({
            id: String(row.id),
            slug: row.slug ? String(row.slug) : undefined,
            title: String(row.title ?? ''),
            category: String(row.category ?? ''),
            year: String(row.year ?? ''),
            featured: Boolean(row.featured),
            summary: String(row.summary ?? ''),
            highlights: asStringArray(row.highlights),
            stack: asStringArray(row.stack),
            repoUrl: row.repo_url ? safeHref(row.repo_url) || null : null,
            repoLabel: row.repo_label ? String(row.repo_label) : undefined,
            imageUrl: safeHref(row.image_url),
            sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
          }))
        );
      } else {
        setProjects(PROJECTS);
      }

      if (!expRes.error && expRes.data && expRes.data.length > 0) {
        anyDbRows = true;
        setExperience(
          expRes.data.map((row) => ({
            id: String(row.id),
            role: String(row.role ?? ''),
            organization: String(row.organization ?? ''),
            period: String(row.period ?? ''),
            current: Boolean(row.current),
            summary: String(row.summary ?? ''),
            highlights: asStringArray(row.highlights),
            sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
          }))
        );
      } else {
        setExperience(EXPERIENCE);
      }

      if (!skillsRes.error && skillsRes.data && skillsRes.data.length > 0) {
        anyDbRows = true;
        setSkillGroups(
          skillsRes.data.map((row) => ({
            id: String(row.id),
            category: String(row.category ?? ''),
            items: asStringArray(row.items),
            sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
          }))
        );
      } else {
        setSkillGroups(SKILL_GROUPS);
      }

      if (!certsRes.error && certsRes.data && certsRes.data.length > 0) {
        anyDbRows = true;
        setCertificates(
          certsRes.data.map((row) => ({
            id: String(row.id),
            title: String(row.title ?? ''),
            issuer: String(row.issuer ?? ''),
            date: String(row.date ?? ''),
            credentialCode: row.credential_code
              ? String(row.credential_code)
              : undefined,
            description: String(row.description ?? ''),
            imageUrl: safeHref(row.image_url),
            sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
          }))
        );
      } else {
        setCertificates(CERTIFICATES);
      }

      setHasDatabaseData(anyDbRows);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const requireClient = () => {
    if (!supabase || !isSupabaseConfigured) {
      throw new Error('Supabase is not configured. Check your .env file.');
    }
    return supabase;
  };

  const saveProfile = useCallback(
    async (nextProfile: ProfileData, nextFocus: FocusItem[]) => {
      const client = requireClient();
      const { error } = await client.from('site_profile').upsert(
        {
          id: 1,
          full_name: nextProfile.fullName,
          short_name: nextProfile.shortName,
          handle: nextProfile.handle,
          brand: nextProfile.brand,
          role: nextProfile.role,
          location: nextProfile.location,
          district: nextProfile.district,
          time_zone: nextProfile.timeZone,
          education_short: nextProfile.educationShort,
          availability: nextProfile.availability,
          tagline: nextProfile.tagline,
          about_paragraphs: nextProfile.aboutParagraphs,
          interests: nextProfile.interests,
          portrait_hero_url: nextProfile.portraitHeroUrl,
          portrait_about_url: nextProfile.portraitAboutUrl,
          resume_url: nextProfile.resumeUrl,
          email: nextProfile.email,
          phone: nextProfile.phone,
          socials: nextProfile.socials,
          current_focus: nextFocus,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      if (error) throw new Error(error.message);
      await refresh();
    },
    [refresh]
  );

  const saveProject = useCallback(
    async (project: Omit<ProjectItem, 'id'> & { id?: string }) => {
      const client = requireClient();
      const payload = {
        slug: project.slug?.trim() || `${toSlug(project.title)}-${Date.now().toString(36)}`,
        title: project.title,
        category: project.category,
        year: project.year,
        featured: project.featured,
        summary: project.summary,
        highlights: project.highlights,
        stack: project.stack,
        repo_url: project.repoUrl || null,
        repo_label: project.repoLabel || null,
        image_url: project.imageUrl,
        sort_order: project.sortOrder ?? 0,
        updated_at: new Date().toISOString(),
      };

      if (isUuid(project.id)) {
        const { error } = await client
          .from('projects')
          .update(payload)
          .eq('id', project.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await client.from('projects').insert(payload);
        if (error) throw new Error(error.message);
      }
      await refresh();
    },
    [refresh]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      const client = requireClient();
      if (!isUuid(id)) {
        throw new Error('This item is still a local fallback. Seed defaults to Supabase first.');
      }
      const { error } = await client.from('projects').delete().eq('id', id);
      if (error) throw new Error(error.message);
      await refresh();
    },
    [refresh]
  );

  const saveExperience = useCallback(
    async (item: Omit<ExperienceItem, 'id'> & { id?: string }) => {
      const client = requireClient();
      const payload = {
        role: item.role,
        organization: item.organization,
        period: item.period,
        current: Boolean(item.current),
        summary: item.summary,
        highlights: item.highlights,
        sort_order: item.sortOrder ?? 0,
        updated_at: new Date().toISOString(),
      };

      if (isUuid(item.id)) {
        const { error } = await client
          .from('experiences')
          .update(payload)
          .eq('id', item.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await client.from('experiences').insert(payload);
        if (error) throw new Error(error.message);
      }
      await refresh();
    },
    [refresh]
  );

  const deleteExperience = useCallback(
    async (id: string) => {
      const client = requireClient();
      if (!isUuid(id)) {
        throw new Error('This item is still a local fallback. Seed defaults to Supabase first.');
      }
      const { error } = await client.from('experiences').delete().eq('id', id);
      if (error) throw new Error(error.message);
      await refresh();
    },
    [refresh]
  );

  const saveSkillGroup = useCallback(
    async (group: Omit<SkillGroup, 'id'> & { id?: string }) => {
      const client = requireClient();
      const payload = {
        category: group.category,
        items: group.items,
        sort_order: group.sortOrder ?? 0,
        updated_at: new Date().toISOString(),
      };

      if (isUuid(group.id)) {
        const { error } = await client
          .from('skill_groups')
          .update(payload)
          .eq('id', group.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await client.from('skill_groups').insert(payload);
        if (error) throw new Error(error.message);
      }
      await refresh();
    },
    [refresh]
  );

  const deleteSkillGroup = useCallback(
    async (id: string) => {
      const client = requireClient();
      if (!isUuid(id)) {
        throw new Error('This item is still a local fallback. Seed defaults to Supabase first.');
      }
      const { error } = await client.from('skill_groups').delete().eq('id', id);
      if (error) throw new Error(error.message);
      await refresh();
    },
    [refresh]
  );

  const saveCertificate = useCallback(
    async (cert: Omit<CertificateItem, 'id'> & { id?: string }) => {
      const client = requireClient();
      const payload = {
        title: cert.title,
        issuer: cert.issuer,
        date: cert.date,
        credential_code: cert.credentialCode || null,
        description: cert.description,
        image_url: cert.imageUrl,
        sort_order: cert.sortOrder ?? 0,
        updated_at: new Date().toISOString(),
      };

      if (isUuid(cert.id)) {
        const { error } = await client
          .from('certificates')
          .update(payload)
          .eq('id', cert.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await client.from('certificates').insert(payload);
        if (error) throw new Error(error.message);
      }
      await refresh();
    },
    [refresh]
  );

  const deleteCertificate = useCallback(
    async (id: string) => {
      const client = requireClient();
      if (!isUuid(id)) {
        throw new Error('This item is still a local fallback. Seed defaults to Supabase first.');
      }
      const { error } = await client.from('certificates').delete().eq('id', id);
      if (error) throw new Error(error.message);
      await refresh();
    },
    [refresh]
  );

  const seedDefaultsToSupabase = useCallback(async () => {
    const client = requireClient();

    // 1. Upsert site profile
    const { error: profileErr } = await client.from('site_profile').upsert(
      {
        id: 1,
        full_name: PROFILE.fullName,
        short_name: PROFILE.shortName,
        handle: PROFILE.handle,
        brand: PROFILE.brand,
        role: PROFILE.role,
        location: PROFILE.location,
        district: PROFILE.district,
        time_zone: PROFILE.timeZone,
        education_short: PROFILE.educationShort,
        availability: PROFILE.availability,
        tagline: PROFILE.tagline,
        about_paragraphs: PROFILE.aboutParagraphs,
        interests: PROFILE.interests,
        portrait_hero_url: PROFILE.portraitHeroUrl,
        portrait_about_url: PROFILE.portraitAboutUrl,
        resume_url: PROFILE.resumeUrl,
        email: PROFILE.email,
        phone: PROFILE.phone,
        socials: PROFILE.socials,
        current_focus: CURRENT_FOCUS,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (profileErr) throw new Error(profileErr.message);

    // 2. Replace list tables cleanly so repeated seed calls never duplicate rows
    const tableDeletes = await Promise.all([
      client.from('projects').delete().not('id', 'is', null),
      client.from('experiences').delete().not('id', 'is', null),
      client.from('skill_groups').delete().not('id', 'is', null),
      client.from('certificates').delete().not('id', 'is', null),
    ]);
    for (const res of tableDeletes) {
      if (res.error) throw new Error(res.error.message);
    }

    const { error: projErr } = await client.from('projects').insert(
      PROJECTS.map((p, index) => ({
        slug: p.id,
        title: p.title,
        category: p.category,
        year: p.year,
        featured: p.featured,
        summary: p.summary,
        highlights: p.highlights,
        stack: p.stack,
        repo_url: p.repoUrl,
        repo_label: p.repoLabel ?? null,
        image_url: p.imageUrl,
        sort_order: index,
      }))
    );
    if (projErr) throw new Error(projErr.message);

    const { error: expErr } = await client.from('experiences').insert(
      EXPERIENCE.map((e, index) => ({
        role: e.role,
        organization: e.organization,
        period: e.period,
        current: Boolean(e.current),
        summary: e.summary,
        highlights: e.highlights,
        sort_order: index,
      }))
    );
    if (expErr) throw new Error(expErr.message);

    const { error: skillErr } = await client.from('skill_groups').insert(
      SKILL_GROUPS.map((g, index) => ({
        category: g.category,
        items: g.items,
        sort_order: index,
      }))
    );
    if (skillErr) throw new Error(skillErr.message);

    const { error: certErr } = await client.from('certificates').insert(
      CERTIFICATES.map((c, index) => ({
        title: c.title,
        issuer: c.issuer,
        date: c.date,
        credential_code: c.credentialCode ?? null,
        description: c.description,
        image_url: c.imageUrl,
        sort_order: index,
      }))
    );
    if (certErr) throw new Error(certErr.message);

    await refresh();
  }, [refresh]);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      profile,
      currentFocus,
      projects,
      experience,
      skillGroups,
      certificates,
      loading,
      source: hasDatabaseData ? 'supabase' : 'fallback',
      hasDatabaseData,
      refresh,
      saveProfile,
      saveProject,
      deleteProject,
      saveExperience,
      deleteExperience,
      saveSkillGroup,
      deleteSkillGroup,
      saveCertificate,
      deleteCertificate,
      seedDefaultsToSupabase,
    }),
    [
      profile,
      currentFocus,
      projects,
      experience,
      skillGroups,
      certificates,
      loading,
      hasDatabaseData,
      refresh,
      saveProfile,
      saveProject,
      deleteProject,
      saveExperience,
      deleteExperience,
      saveSkillGroup,
      deleteSkillGroup,
      saveCertificate,
      deleteCertificate,
      seedDefaultsToSupabase,
    ]
  );

  return (
    <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return ctx;
}
