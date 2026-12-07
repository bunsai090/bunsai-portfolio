import { useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePortfolio } from '@/context/PortfolioContext';
import type { ExperienceItem } from '@/data/portfolio';
import { AdminModal } from '@/components/admin/AdminModal';

interface ExperienceFormState {
  id?: string;
  role: string;
  organization: string;
  period: string;
  current: boolean;
  summary: string;
  highlightsText: string;
  sortOrder: number;
}

function emptyExperience(sortOrder: number): ExperienceFormState {
  return {
    role: '',
    organization: '',
    period: '',
    current: false,
    summary: '',
    highlightsText: '',
    sortOrder,
  };
}

function fromExperience(item: ExperienceItem, fallbackOrder: number): ExperienceFormState {
  return {
    id: item.id,
    role: item.role,
    organization: item.organization,
    period: item.period,
    current: Boolean(item.current),
    summary: item.summary,
    highlightsText: item.highlights.join('\n'),
    sortOrder: item.sortOrder ?? fallbackOrder,
  };
}

export function ExperienceEditor() {
  const { experience, saveExperience, deleteExperience } = usePortfolio();
  const [editing, setEditing] = useState<ExperienceFormState | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(emptyExperience(experience.length));
    setModalOpen(true);
  };

  const openEdit = (item: ExperienceItem, idx: number) => {
    setEditing(fromExperience(item, idx));
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.role.trim() || !editing.organization.trim()) {
      toast.error('Role and organization are required.');
      return;
    }

    setSaving(true);
    try {
      await saveExperience({
        id: editing.id,
        role: editing.role.trim(),
        organization: editing.organization.trim(),
        period: editing.period.trim(),
        current: editing.current,
        summary: editing.summary.trim(),
        highlights: editing.highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        sortOrder: Number(editing.sortOrder) || 0,
      });
      toast.success(editing.id ? 'Experience updated' : 'Experience added');
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteExperience(id);
      setConfirmDeleteId(null);
      toast.success('Timeline entry deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Experience & Education ({experience.length})
          </h2>
          <p className="text-xs text-ink-muted">
            Rendered chronologically in the Home page vertical timeline.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="pressable inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink hover:opacity-95"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Add Entry</span>
        </button>
      </div>

      <AdminModal
        open={modalOpen && Boolean(editing)}
        title={editing?.id ? 'Edit Timeline Entry' : 'New Timeline Entry'}
        onClose={closeModal}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="exp-role" className="block text-xs font-medium text-ink-secondary">
                Role or Degree
              </label>
              <input
                id="exp-role"
                type="text"
                required
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="exp-org" className="block text-xs font-medium text-ink-secondary">
                Company or School
              </label>
              <input
                id="exp-org"
                type="text"
                required
                value={editing.organization}
                onChange={(e) =>
                  setEditing({ ...editing, organization: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="exp-period" className="block text-xs font-medium text-ink-secondary">
                Date Range
              </label>
              <input
                id="exp-period"
                type="text"
                value={editing.period}
                onChange={(e) => setEditing({ ...editing, period: e.target.value })}
                placeholder="May 2025 – Present"
                className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="exp-order" className="block text-xs font-medium text-ink-secondary">
                Sort Order
              </label>
              <input
                id="exp-order"
                type="number"
                value={editing.sortOrder}
                onChange={(e) =>
                  setEditing({ ...editing, sortOrder: Number(e.target.value) })
                }
                className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="exp-summary" className="block text-xs font-medium text-ink-secondary">
                Summary
              </label>
              <textarea
                id="exp-summary"
                rows={2}
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="exp-highlights" className="block text-xs font-medium text-ink-secondary">
                Key Responsibilities (one per line)
              </label>
              <textarea
                id="exp-highlights"
                rows={3}
                value={editing.highlightsText}
                onChange={(e) =>
                  setEditing({ ...editing, highlightsText: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-secondary">
                <input
                  type="checkbox"
                  checked={editing.current}
                  onChange={(e) =>
                    setEditing({ ...editing, current: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Highlight as active/current role</span>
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
              <span>{saving ? 'Saving…' : 'Save Entry'}</span>
            </button>
          </div>
          </form>
        )}
      </AdminModal>

      <div className="space-y-3">
        {experience.map((item, idx) => (
          <div
            key={item.id}
            className="atelier-card atelier-card-interactive flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-semibold text-ink">
                  {item.role}
                </span>
                {item.current && (
                  <span className="rounded-md border border-accent/40 bg-accent/10 px-1.5 py-0.5 text-[10px] font-medium text-accent">
                    Current
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-xs text-ink-secondary">
                {item.organization}{' '}
                <span className="tabular-mono text-ink-muted">· {item.period}</span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(item, idx)}
                className="pressable inline-flex items-center gap-1 rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Edit</span>
              </button>

              {confirmDeleteId === item.id ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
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
                  aria-label={`Delete ${item.role}`}
                  onClick={() => setConfirmDeleteId(item.id)}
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
