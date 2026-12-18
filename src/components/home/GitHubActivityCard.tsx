import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRightIcon,
  GitBranchIcon,
  RefreshIcon,
} from '@/components/icons/SolarIcons';
import { usePortfolio } from '@/context/PortfolioContext';

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionsApiResponse {
  total?: Record<string, number>;
  contributions?: ContributionDay[];
}

interface RecentCommit {
  sha: string;
  shortSha: string;
  message: string;
  repoName: string;
  date: string;
  htmlUrl: string;
}

interface GitHubRepoItem {
  name: string;
  full_name: string;
  fork: boolean;
}

interface GitHubCommitItem {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author?: {
      date?: string;
    };
  };
}

type YearRange = 'last' | '2026' | '2025' | '2024';

const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes

function readCache<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts: number; data: T };
    if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // Ignore storage quota errors
  }
}

function extractGitHubUsername(socials: Array<{ label: string; href: string }>): {
  username: string;
  profileUrl: string;
} {
  const gh = socials.find((s) => s.label.toLowerCase().includes('github'));
  const rawHref = gh?.href || 'https://github.com/bunsai090';
  try {
    const parsed = new URL(rawHref);
    const segment = parsed.pathname.split('/').filter(Boolean)[0];
    if (segment) {
      return {
        username: segment,
        profileUrl: `https://github.com/${segment}`,
      };
    }
  } catch {
    // Fallback to default handle
  }
  return {
    username: 'bunsai090',
    profileUrl: 'https://github.com/bunsai090',
  };
}

function formatDateLabel(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

function formatCommitDate(isoDate: string): string {
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(dt);
}

function getLevelStyle(level: 0 | 1 | 2 | 3 | 4): string {
  switch (level) {
    case 1:
      return 'color-mix(in srgb, var(--status-live) 30%, var(--canvas))';
    case 2:
      return 'color-mix(in srgb, var(--status-live) 54%, var(--canvas))';
    case 3:
      return 'color-mix(in srgb, var(--status-live) 78%, var(--canvas))';
    case 4:
      return 'var(--status-live)';
    default:
      return 'var(--canvas)';
  }
}

export function GitHubActivityCard() {
  const { profile } = usePortfolio();
  const { username, profileUrl } = useMemo(
    () => extractGitHubUsername(profile.socials),
    [profile.socials]
  );

  const [year, setYear] = useState<YearRange>('last');
  const [days, setDays] = useState<ContributionDay[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);

  const [commits, setCommits] = useState<RecentCommit[]>([]);
  const [commitsLoading, setCommitsLoading] = useState(true);

  const fetchContributions = useCallback(
    async (signal?: AbortSignal, bypassCache = false) => {
      const cacheKey = `gh_contrib_${username}_${year}`;
      if (!bypassCache) {
        const cached = readCache<{ total: number; list: ContributionDay[] }>(cacheKey);
        if (cached) {
          setDays(cached.list);
          setTotalCount(cached.total);
          setLoading(false);
          setError(null);
          return;
        }
      }

      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=${year}`,
          { signal }
        );
        if (!res.ok) {
          throw new Error(`GitHub activity returned ${res.status}`);
        }
        const json = (await res.json()) as ContributionsApiResponse;
        const list = Array.isArray(json.contributions) ? json.contributions : [];
        const total =
          json.total?.[year] ??
          list.reduce((acc, item) => acc + (item.count || 0), 0);

        setDays(list);
        setTotalCount(total);
        writeCache(cacheKey, { total, list });
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError('Unable to reach GitHub activity right now.');
      } finally {
        setLoading(false);
      }
    },
    [username, year]
  );

  const fetchRecentCommits = useCallback(
    async (signal?: AbortSignal, bypassCache = false) => {
      const cacheKey = `gh_commits_${username}`;
      if (!bypassCache) {
        const cached = readCache<RecentCommit[]>(cacheKey);
        if (cached) {
          setCommits(cached);
          setCommitsLoading(false);
          return;
        }
      }

      setCommitsLoading(true);
      try {
        const reposRes = await fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=4`,
          { signal }
        );
        if (!reposRes.ok) {
          setCommitsLoading(false);
          return;
        }
        const repos = (await reposRes.json()) as GitHubRepoItem[];
        const targetRepos = Array.isArray(repos) ? repos.slice(0, 3) : [];

        const commitLists = await Promise.all(
          targetRepos.map(async (repo) => {
            try {
              const cRes = await fetch(
                `https://api.github.com/repos/${repo.full_name}/commits?per_page=3`,
                { signal }
              );
              if (!cRes.ok) return [] as RecentCommit[];
              const items = (await cRes.json()) as GitHubCommitItem[];
              if (!Array.isArray(items)) return [] as RecentCommit[];
              return items.map((item) => ({
                sha: item.sha,
                shortSha: item.sha.slice(0, 7),
                message: (item.commit?.message ?? '').split('\n')[0] || 'Commit update',
                repoName: repo.name,
                date: item.commit?.author?.date ?? '',
                htmlUrl: item.html_url,
              }));
            } catch {
              return [] as RecentCommit[];
            }
          })
        );

        const merged = commitLists
          .flat()
          .sort(
            (a, b) =>
              new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
          )
          .slice(0, 4);

        setCommits(merged);
        writeCache(cacheKey, merged);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
      } finally {
        setCommitsLoading(false);
      }
    },
    [username]
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchContributions(controller.signal);
    return () => controller.abort();
  }, [fetchContributions]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchRecentCommits(controller.signal);
    return () => controller.abort();
  }, [fetchRecentCommits]);

  // Group into Sunday-start weeks for a responsive 53-week x 7-day GitHub grid
  const { weeks, monthLabels } = useMemo(() => {
    if (days.length === 0) {
      return {
        weeks: [] as Array<Array<ContributionDay | null>>,
        monthLabels: [] as Array<{ weekIndex: number; label: string }>,
      };
    }

    const firstDateParts = days[0].date.split('-').map(Number);
    const firstDate = new Date(
      Date.UTC(firstDateParts[0], firstDateParts[1] - 1, firstDateParts[2])
    );
    const startPad = firstDate.getUTCDay();

    const padded: Array<ContributionDay | null> = [
      ...Array.from({ length: startPad }, () => null),
      ...days,
    ];

    const grouped: Array<Array<ContributionDay | null>> = [];
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      while (slice.length < 7) slice.push(null);
      grouped.push(slice);
    }

    const labels: Array<{ weekIndex: number; label: string }> = [];
    let lastMonth = -1;
    const monthFormatter = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      timeZone: 'UTC',
    });

    grouped.forEach((week, weekIdx) => {
      const firstReal = week.find((d) => d !== null);
      if (!firstReal) return;
      const parts = firstReal.date.split('-').map(Number);
      const month = parts[1] - 1;
      if (month !== lastMonth) {
        const prev = labels[labels.length - 1];
        if ((!prev || weekIdx - prev.weekIndex >= 4) && weekIdx <= grouped.length - 3) {
          const dt = new Date(Date.UTC(parts[0], month, 1));
          labels.push({
            weekIndex: weekIdx,
            label: monthFormatter.format(dt),
          });
        }
        lastMonth = month;
      }
    });

    return { weeks: grouped, monthLabels: labels };
  }, [days]);

  const formattedTotal =
    totalCount !== null ? new Intl.NumberFormat('en-US').format(totalCount) : '—';

  return (
    <section aria-labelledby="github-activity-heading" className="atelier-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <GitBranchIcon
            className="h-4 w-4 text-status-live"
            aria-hidden="true"
          />
          <h2
            id="github-activity-heading"
            className="font-display text-sm font-semibold text-ink"
          >
            GitHub Activity
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              void fetchContributions(undefined, true);
              void fetchRecentCommits(undefined, true);
            }}
            aria-label="Refresh GitHub activity"
            className="pressable inline-flex h-6 w-6 items-center justify-center rounded-lg border border-border bg-canvas text-ink-muted hover:border-border-strong hover:text-ink"
          >
            <RefreshIcon
              className={`h-3 w-3 ${loading || commitsLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>

          <a
            href={profileUrl}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`Open @${username} on GitHub`}
            className="pressable inline-flex items-center gap-1 rounded-lg border border-border bg-canvas px-2 py-1 text-[11px] font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
          >
            <span className="tabular-mono" translate="no">
              @{username}
            </span>
            <ArrowUpRightIcon className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="bg-canvas/55 p-4">
        <div className="mb-2.5 flex flex-col gap-2">
          <div className="flex h-5 items-center overflow-hidden text-[11px] leading-5">
            {hoveredDay ? (
              <span className="tabular-mono block w-full truncate text-ink">
                {hoveredDay.count}{' '}
                {hoveredDay.count === 1 ? 'contribution' : 'contributions'} ·{' '}
                {formatDateLabel(hoveredDay.date)}
              </span>
            ) : (
              <span className="tabular-mono block w-full truncate text-ink-secondary">
                {loading
                  ? 'Loading contributions…'
                  : `${formattedTotal} contributions ${
                      year === 'last' ? 'in the last year' : `in ${year}`
                    }`}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Select contribution year"
              className="inline-flex rounded-lg border border-border bg-surface p-0.5"
            >
              {(
                [
                  { id: 'last', label: '1Y' },
                  { id: '2026', label: '2026' },
                  { id: '2025', label: '2025' },
                  { id: '2024', label: '2024' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={year === option.id}
                  onClick={() => setYear(option.id)}
                  className={`tabular-mono pressable rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                    year === option.id
                      ? 'bg-accent text-accent-ink font-semibold'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error ? (
          <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-border bg-surface/60 py-6 text-center text-xs text-ink-muted">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void fetchContributions(undefined, true)}
              className="pressable inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-3 py-1.5 text-xs font-medium text-ink hover:text-accent"
            >
              <RefreshIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <div className="w-full">
            {weeks.length > 0 && (
              <div
                className="relative mb-1.5 h-3.5 w-full text-[9px] text-ink-muted"
                aria-hidden="true"
              >
                {monthLabels.map((m) => (
                  <span
                    key={`${m.label}-${m.weekIndex}`}
                    style={{ left: `${(m.weekIndex / weeks.length) * 100}%` }}
                    className="tabular-mono absolute top-0 leading-none"
                  >
                    {m.label}
                  </span>
                ))}
              </div>
            )}

            {loading && weeks.length === 0 ? (
              <div
                className="grid gap-[2px]"
                style={{ gridTemplateColumns: 'repeat(53, minmax(0, 1fr))' }}
                aria-hidden="true"
              >
                {Array.from({ length: 53 }).map((_, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[2px]">
                    {Array.from({ length: 7 }).map((__, dIdx) => (
                      <span
                        key={dIdx}
                        className="aspect-square w-full rounded-[2px] border border-border/60 bg-canvas"
                      />
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="-m-1 grid gap-[2px] p-1"
                style={{
                  gridTemplateColumns: `repeat(${Math.max(1, weeks.length)}, minmax(0, 1fr))`,
                }}
                onPointerLeave={() => setHoveredDay(null)}
              >
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[2px]">
                    {week.map((day, dIdx) => {
                      if (!day) {
                        return (
                          <span
                            key={`pad-${wIdx}-${dIdx}`}
                            className="aspect-square w-full"
                            aria-hidden="true"
                          />
                        );
                      }
                      return (
                        <button
                          key={day.date}
                          type="button"
                          onPointerEnter={() => setHoveredDay(day)}
                          onFocus={() => setHoveredDay(day)}
                          onBlur={() => setHoveredDay(null)}
                          aria-label={`${day.count} ${
                            day.count === 1 ? 'contribution' : 'contributions'
                          } on ${formatDateLabel(day.date)}`}
                          style={{ backgroundColor: getLevelStyle(day.level) }}
                          className={`aspect-square w-full rounded-[2px] border focus-visible:ring-1 focus-visible:ring-accent focus-visible:outline-none ${
                            day.level === 0
                              ? 'border-border/70 hover:border-ink/45'
                              : 'border-transparent hover:border-ink/85'
                          }`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-3 flex items-center justify-between text-[11px] text-ink-muted">
          <span>Live via GitHub</span>
          <div className="flex items-center gap-1" aria-hidden="true">
            <span>Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                style={{ backgroundColor: getLevelStyle(lvl) }}
                className={`h-2 w-2 rounded-[2px] ${
                  lvl === 0 ? 'border border-border/70' : ''
                }`}
              />
            ))}
            <span>More</span>
          </div>
        </div>

        {/* Recent Commits Feed */}
        <div className="mt-4 border-t border-border pt-3.5">
          <div className="flex items-center justify-between text-xs">
            <h3 className="font-display font-semibold text-ink">
              Recent Commits
            </h3>
            <a
              href={`${profileUrl}?tab=repositories`}
              target="_blank"
              rel="noreferrer noopener"
              className="text-[11px] text-ink-muted hover:text-accent"
            >
              View repos
            </a>
          </div>

          {commitsLoading ? (
            <div className="mt-2.5 space-y-2" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-9 rounded-lg border border-border/60 bg-surface/50"
                />
              ))}
            </div>
          ) : commits.length === 0 ? (
            <p className="mt-2 text-[11px] text-ink-muted">
              No recent public commits loaded.{' '}
              <a
                href={profileUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="underline hover:text-accent"
              >
                Open GitHub profile
              </a>
            </p>
          ) : (
            <ul className="mt-2.5 space-y-1.5">
              {commits.map((commit) => (
                <li key={commit.sha}>
                  <a
                    href={commit.htmlUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex items-start justify-between gap-2.5 rounded-lg border border-border/70 bg-surface/65 px-2.5 py-2 transition-colors duration-150 hover:border-border-strong hover:bg-surface"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium text-ink group-hover:text-accent">
                        {commit.message}
                      </div>
                      <div className="tabular-mono mt-0.5 flex min-w-0 items-center gap-1.5 text-[10px] text-ink-muted">
                        <span className="shrink-0 whitespace-nowrap text-status-live" translate="no">
                          {commit.shortSha}
                        </span>
                        <span className="shrink-0" aria-hidden="true">·</span>
                        <span className="min-w-0 truncate" translate="no">
                          {commit.repoName}
                        </span>
                        {commit.date && (
                          <>
                            <span className="shrink-0" aria-hidden="true">·</span>
                            <span className="shrink-0 whitespace-nowrap">
                              {formatCommitDate(commit.date)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <ArrowUpRightIcon
                      className="mt-0.5 h-3 w-3 shrink-0 text-ink-muted group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
