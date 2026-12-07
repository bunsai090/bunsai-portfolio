import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, FolderLock } from 'lucide-react';
import { AppLink, useRouter } from '@/context/RouterContext';
import { usePortfolio } from '@/context/PortfolioContext';
import type { ProjectItem } from '@/data/portfolio';
import { ProjectDrawer } from '@/components/modals/ProjectDrawer';

const STACK_FILTERS = ['All', 'React', 'PHP', 'Firebase', 'Tailwind CSS'] as const;

export function ProjectsPage() {
  const { getQueryParam, setQueryParam } = useRouter();
  const { projects } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const activeFilter = getQueryParam('stack') || 'All';

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return projects;
    const needle = activeFilter.toLowerCase();
    return projects.filter((project) =>
      project.stack.some((tech) => tech.toLowerCase().includes(needle))
    );
  }, [activeFilter, projects]);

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
          All Projects
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
          {projects.length} production, academic, and internship systems engineered with React, TypeScript, PHP, Firebase, and relational databases.
        </p>

        <div
          className="mt-5 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter projects by technology"
        >
          {STACK_FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setQueryParam('stack', filter === 'All' ? null : filter)
                }
                className={`pressable rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                  active
                    ? 'border-accent bg-accent text-accent-ink font-semibold'
                    : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="atelier-card p-8 text-center text-sm text-ink-muted">
          No projects match the selected stack filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="atelier-card atelier-card-interactive flex flex-col overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                className="group text-left focus-visible:outline-offset-[-2px]"
              >
                <div className="overflow-hidden border-b border-border bg-canvas/70">
                  <img
                    src={project.imageUrl}
                    alt={`Screenshot of ${project.title}`}
                    width={960}
                    height={540}
                    loading="lazy"
                    className="atelier-img-zoom aspect-[16/10] w-full object-cover object-top"
                  />
                </div>
              </button>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>{project.category}</span>
                    <span className="tabular-mono">{project.year}</span>
                  </div>

                  <h2 className="mt-1.5 font-display text-lg font-semibold text-ink">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="text-left hover:text-accent"
                    >
                      {project.title}
                    </button>
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-4 space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        translate="no"
                        className="rounded-md border border-border bg-canvas px-2 py-0.5 text-[11px] text-ink-muted"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="font-medium text-accent hover:underline"
                    >
                      Inspect details
                    </button>

                    {project.repoUrl ? (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-ink-secondary hover:text-ink"
                      >
                        <span>Repository</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-ink-muted">
                        <FolderLock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>{project.repoLabel ?? 'Private Repo'}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
