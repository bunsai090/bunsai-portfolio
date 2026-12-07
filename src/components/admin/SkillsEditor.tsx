import { useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePortfolio } from '@/context/PortfolioContext';
import type { SkillGroup } from '@/data/portfolio';
import { AdminModal } from '@/components/admin/AdminModal';

interface SkillFormState {
  id?: string;
  category: string;
  itemsText: string;
  sortOrder: number;
}

export function SkillsEditor() {
  const { skillGroups, saveSkillGroup, deleteSkillGroup } = usePortfolio();
  const [editing, setEditing] = useState<SkillFormState | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const openCreate = () => {
    setEditing({
      category: '',
      itemsText: '',
      sortOrder: skillGroups.length,
    });
    setModalOpen(true);
  };

  const openEdit = (group: SkillGroup, idx: number) => {
    setEditing({
      id: group.id,
      category: group.category,
      itemsText: group.items.join(', '),
      sortOrder: group.sortOrder ?? idx,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.category.trim()) {
      toast.error('Category name is required.');
      return;
    }

    setSaving(true);
    try {
      await saveSkillGroup({
        id: editing.id,
        category: editing.category.trim(),
        items: editing.itemsText
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        sortOrder: Number(editing.sortOrder) || 0,
      });
      toast.success(editing.id ? 'Skill group updated' : 'Skill group added');
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save skill group.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSkillGroup(id);
      setConfirmDeleteKey(null);
      toast.success('Skill group deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Technical Stack ({skillGroups.length} groups)
          </h2>
          <p className="text-xs text-ink-muted">
            Organize skills into clean categories shown in the right-hand portfolio sidebar.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="pressable inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink hover:opacity-95"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Add Group</span>
        </button>
      </div>

      <AdminModal
        open={modalOpen && Boolean(editing)}
        title={editing?.id ? 'Edit Skill Group' : 'New Skill Group'}
        onClose={closeModal}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1.5fr_0.5fr]">
            <div>
              <label htmlFor="skill-cat" className="block text-xs font-medium text-ink-secondary">
                Category Name
              </label>
              <input
                id="skill-cat"
                type="text"
                required
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                placeholder="Frontend & UI"
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="skill-order" className="block text-xs font-medium text-ink-secondary">
                Sort Order
              </label>
              <input
                id="skill-order"
                type="number"
                value={editing.sortOrder}
                onChange={(e) =>
                  setEditing({ ...editing, sortOrder: Number(e.target.value) })
                }
                className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="skill-items" className="block text-xs font-medium text-ink-secondary">
                Skills (comma-separated)
              </label>
              <textarea
                id="skill-items"
                rows={3}
                value={editing.itemsText}
                onChange={(e) => setEditing({ ...editing, itemsText: e.target.value })}
                placeholder="React, TypeScript, Tailwind CSS…"
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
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
              <span>{saving ? 'Saving…' : 'Save Group'}</span>
            </button>
          </div>
          </form>
        )}
      </AdminModal>

      <div className="space-y-3">
        {skillGroups.map((group, idx) => {
          const rowKey = group.id ?? group.category;
          return (
            <div
              key={rowKey}
              className="atelier-card atelier-card-interactive flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-start"
            >
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-sm font-semibold text-ink">
                  {group.category}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      translate="no"
                      className="rounded-md border border-border bg-canvas px-2 py-0.5 text-xs text-ink-secondary"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(group, idx)}
                  className="pressable inline-flex items-center gap-1 rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Edit</span>
                </button>

                {group.id &&
                  (confirmDeleteKey === rowKey ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDelete(group.id!)}
                        className="pressable rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-accent-ink"
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(null)}
                        className="pressable rounded-lg border border-border bg-canvas px-2 py-1.5 text-xs text-ink-muted"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Delete ${group.category}`}
                      onClick={() => setConfirmDeleteKey(rowKey)}
                      className="pressable rounded-lg border border-border bg-canvas p-1.5 text-ink-muted hover:border-border-strong hover:text-ink"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
