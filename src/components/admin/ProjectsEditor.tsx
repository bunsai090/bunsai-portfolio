import { useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Save, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePortfolio } from '@/context/PortfolioContext';
import type { ProjectItem } from '@/data/portfolio';
import { MediaUploadButton } from '@/components/admin/MediaUploadButton';
import { AdminModal } from '@/components/admin/AdminModal';

interface ProjectFormState {
  id?: string;
  slug?: string;
  title: string;
  category: string;
  year: string;
  featured: boolean;
  summary: string;
  highlightsText: string;
  stackText: string;
  repoUrl: string;
  repoLabel: string;
  imageUrl: string;
  sortOrder: number;
}

function emptyProject(sortOrder: number): ProjectFormState {
  return {
    title: '',
    category: 'React · Web App',
    year: String(new Date().getFullYear()),
    featured: false,
    summary: '',
    highlightsText: '',
    stackText: 'React, TypeScript, Tailwind CSS',
    repoUrl: '',
    repoLabel: '',
    imageUrl: '',
    sortOrder,
  };
}

function fromProject(p: ProjectItem, fallbackOrder: number): ProjectFormState {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    year: p.year,
    featured: p.featured,
    summary: p.summary,
    highlightsText: p.highlights.join('\n'),
    stackText: p.stack.join(', '),
    repoUrl: p.repoUrl ?? '',
    repoLabel: p.repoLabel ?? '',
    imageUrl: p.imageUrl,
    sortOrder: p.sortOrder ?? fallbackOrder,
  };
}

export function ProjectsEditor() {
  const { projects, saveProject, deleteProject } = usePortfolio();
  const [editing, setEditing] = useState<ProjectFormState | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(emptyProject(projects.length));
    setModalOpen(true);
  };

  const openEdit = (project: ProjectItem, idx: number) => {
    setEditing(fromProject(project, idx));
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim()) {
      toast.error('Project title is required.');
      return;
    }

    setSaving(true);
    try {
      await saveProject({
        id: editing.id,
        slug: editing.slug,
        title: editing.title.trim(),
        category: editing.category.trim(),
        year: editing.year.trim(),
        featured: editing.featured,
        summary: editing.summary.trim(),
        highlights: editing.highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        stack: editing.stackText
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        repoUrl: editing.repoUrl.trim() || null,
        repoLabel: editing.repoLabel.trim() || undefined,
        imageUrl: editing.imageUrl.trim(),
        sortOrder: Number(editing.sortOrder) || 0,
      });
      toast.success(editing.id ? 'Project updated' : 'Project added');
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProject(id);
      setConfirmDeleteId(null);
      toast.success('Project deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Projects ({projects.length})
          </h2>
          <p className="text-xs text-ink-muted">
            Featured projects appear directly on the homepage Selected Work grid.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="pressable inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink hover:opacity-95"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Add Project</span>
        </button>
      </div>

      <AdminModal
        open={modalOpen && Boolean(editing)}
        title={editing?.id ? 'Edit Project' : 'New Project'}
        onClose={closeModal}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="proj-title" className="block text-xs font-medium text-ink-secondary">
                Project Title
              </label>
              <input
                id="proj-title"
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="proj-cat" className="block text-xs font-medium text-ink-secondary">
                Category / Tag
              </label>
              <input
                id="proj-cat"
                type="text"
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="proj-year" className="block text-xs font-medium text-ink-secondary">
                  Year
                </label>
                <input
                  id="proj-year"
                  type="text"
                  value={editing.year}
                  onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                  className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="proj-order" className="block text-xs font-medium text-ink-secondary">
                  Sort Order
                </label>
                <input
                  id="proj-order"
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing({ ...editing, sortOrder: Number(e.target.value) })
                  }
                  className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="proj-summary" className="block text-xs font-medium text-ink-secondary">
                Summary
              </label>
              <textarea
                id="proj-summary"
                rows={2}
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="proj-highlights" className="block text-xs font-medium text-ink-secondary">
                Implementation Highlights (one bullet per line)
              </label>
              <textarea
                id="proj-highlights"
                rows={3}
                value={editing.highlightsText}
                onChange={(e) =>
                  setEditing({ ...editing, highlightsText: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="proj-stack" className="block text-xs font-medium text-ink-secondary">
                Tech Stack (comma-separated)
              </label>
              <input
                id="proj-stack"
                type="text"
                value={editing.stackText}
                onChange={(e) => setEditing({ ...editing, stackText: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="proj-repo" className="block text-xs font-medium text-ink-secondary">
                GitHub Repository URL (optional)
              </label>
              <input
                id="proj-repo"
                type="url"
                value={editing.repoUrl}
                onChange={(e) => setEditing({ ...editing, repoUrl: e.target.value })}
                placeholder="https://github.com/…"
                className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
              />
            </div>

            <div>
              <label htmlFor="proj-repolabel" className="block text-xs font-medium text-ink-secondary">
                Private Repo Label (if no URL)
              </label>
              <input
                id="proj-repolabel"
                type="text"
                value={editing.repoLabel}
                onChange={(e) => setEditing({ ...editing, repoLabel: e.target.value })}
                placeholder="Internship Deliverable · Private Repo"
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="proj-img" className="block text-xs font-medium text-ink-secondary">
                Screenshot / Preview Image URL
              </label>
              <div className="mt-1 flex flex-wrap gap-2">
                <input
                  id="proj-img"
                  type="url"
                  value={editing.imageUrl}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  placeholder="https://…"
                  className="tabular-mono min-w-0 flex-1 rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
                />
                <MediaUploadButton
                  folder="projects"
                  label="Upload screenshot"
                  onUploaded={(url) => setEditing({ ...editing, imageUrl: url })}
                />
              </div>
              {editing.imageUrl && (
                <img
                  src={editing.imageUrl}
                  alt="Project preview"
                  width={320}
                  height={180}
                  className="mt-2.5 aspect-[16/10] w-48 rounded-lg border border-border object-cover object-top"
                />
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-secondary">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) =>
                    setEditing({ ...editing, featured: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Feature this project on the Home page</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="pressable rounded-xl border border-border bg-canvas px-4 py-2 text-xs font-medium text-ink-secondary hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="pressable inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:opacity-95 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Save className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>{saving ? 'Saving…' : 'Save Project'}</span>
            </button>
          </div>
          </form>
        )}
      </AdminModal>

      <div className="space-y-3">
        {projects.map((project, idx) => (
          <div
            key={project.id}
            className="atelier-card atelier-card-interactive flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              {project.imageUrl && (
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  width={72}
                  height={48}
                  className="h-12 w-18 shrink-0 rounded-lg border border-border object-cover object-top"
                />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-display text-sm font-semibold text-ink">
                    {project.title}
                  </span>
                  {project.featured && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-accent/40 bg-accent/10 px-1.5 py-0.5 text-[10px] font-medium text-accent">
                      <Star className="h-2.5 w-2.5" strokeWidth={2} aria-hidden="true" />
                      <span>Featured</span>
                    </span>
                  )}
                </div>
                <div className="tabular-mono mt-0.5 text-xs text-ink-muted">
                  {project.category} · {project.year}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(project, idx)}
                className="pressable inline-flex items-center gap-1 rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Edit</span>
              </button>

              {confirmDeleteId === project.id ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDelete(project.id)}
                    className="pressable rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-accent-ink"
                  >
                    Confirm delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="pressable rounded-lg border border-border bg-canvas px-2 py-1.5 text-xs text-ink-muted"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  aria-label={`Delete ${project.title}`}
                  onClick={() => setConfirmDeleteId(project.id)}
                  className="pressable rounded-lg border border-border bg-canvas p-1.5 text-ink-muted hover:border-border-strong hover:text-ink"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
