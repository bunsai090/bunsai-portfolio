import { useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePortfolio } from '@/context/PortfolioContext';
import type { CertificateItem } from '@/data/portfolio';
import { MediaUploadButton } from '@/components/admin/MediaUploadButton';
import { AdminModal } from '@/components/admin/AdminModal';

interface CertFormState {
  id?: string;
  title: string;
  issuer: string;
  date: string;
  credentialCode: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
}

function emptyCert(sortOrder: number): CertFormState {
  return {
    title: '',
    issuer: '',
    date: '',
    credentialCode: '',
    description: '',
    imageUrl: '',
    sortOrder,
  };
}

function fromCert(c: CertificateItem, fallbackOrder: number): CertFormState {
  return {
    id: c.id,
    title: c.title,
    issuer: c.issuer,
    date: c.date,
    credentialCode: c.credentialCode ?? '',
    description: c.description,
    imageUrl: c.imageUrl,
    sortOrder: c.sortOrder ?? fallbackOrder,
  };
}

export function CertificatesEditor() {
  const { certificates, saveCertificate, deleteCertificate } = usePortfolio();
  const [editing, setEditing] = useState<CertFormState | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(emptyCert(certificates.length));
    setModalOpen(true);
  };

  const openEdit = (cert: CertificateItem, idx: number) => {
    setEditing(fromCert(cert, idx));
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim() || !editing.issuer.trim()) {
      toast.error('Certificate title and issuer are required.');
      return;
    }

    setSaving(true);
    try {
      await saveCertificate({
        id: editing.id,
        title: editing.title.trim(),
        issuer: editing.issuer.trim(),
        date: editing.date.trim(),
        credentialCode: editing.credentialCode.trim() || undefined,
        description: editing.description.trim(),
        imageUrl: editing.imageUrl.trim(),
        sortOrder: Number(editing.sortOrder) || 0,
      });
      toast.success(editing.id ? 'Certificate updated' : 'Certificate added');
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save certificate.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCertificate(id);
      setConfirmDeleteId(null);
      toast.success('Certificate deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Certifications ({certificates.length})
          </h2>
          <p className="text-xs text-ink-muted">
            Top 4 certificates display on the Home page; all entries appear on /certificates.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="pressable inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink hover:opacity-95"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Add Certificate</span>
        </button>
      </div>

      <AdminModal
        open={modalOpen && Boolean(editing)}
        title={editing?.id ? 'Edit Certificate' : 'New Certificate'}
        onClose={closeModal}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="cert-title" className="block text-xs font-medium text-ink-secondary">
                Certificate Title
              </label>
              <input
                id="cert-title"
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="cert-issuer" className="block text-xs font-medium text-ink-secondary">
                Issuer / Organization
              </label>
              <input
                id="cert-issuer"
                type="text"
                required
                value={editing.issuer}
                onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cert-date" className="block text-xs font-medium text-ink-secondary">
                  Date
                </label>
                <input
                  id="cert-date"
                  type="text"
                  value={editing.date}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  placeholder="Feb 2026"
                  className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="cert-order" className="block text-xs font-medium text-ink-secondary">
                  Sort Order
                </label>
                <input
                  id="cert-order"
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing({ ...editing, sortOrder: Number(e.target.value) })
                  }
                  className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cert-code" className="block text-xs font-medium text-ink-secondary">
                Credential Code (optional)
              </label>
              <input
                id="cert-code"
                type="text"
                value={editing.credentialCode}
                onChange={(e) =>
                  setEditing({ ...editing, credentialCode: e.target.value })
                }
                className="tabular-mono mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="cert-desc" className="block text-xs font-medium text-ink-secondary">
                Description
              </label>
              <textarea
                id="cert-desc"
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="cert-img" className="block text-xs font-medium text-ink-secondary">
                Certificate Image URL
              </label>
              <div className="mt-1 flex flex-wrap gap-2">
                <input
                  id="cert-img"
                  type="url"
                  value={editing.imageUrl}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  placeholder="https://…"
                  className="tabular-mono min-w-0 flex-1 rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
                />
                <MediaUploadButton
                  folder="certificates"
                  label="Upload certificate"
                  onUploaded={(url) => setEditing({ ...editing, imageUrl: url })}
                />
              </div>
              {editing.imageUrl && (
                <img
                  src={editing.imageUrl}
                  alt="Certificate preview"
                  width={320}
                  height={200}
                  className="mt-2.5 aspect-[16/10] w-48 rounded-lg border border-border object-cover"
                />
              )}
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
              <span>{saving ? 'Saving…' : 'Save Certificate'}</span>
            </button>
          </div>
          </form>
        )}
      </AdminModal>

      <div className="space-y-3">
        {certificates.map((cert, idx) => (
          <div
            key={cert.id}
            className="atelier-card atelier-card-interactive flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              {cert.imageUrl && (
                <img
                  src={cert.imageUrl}
                  alt={cert.title}
                  width={72}
                  height={48}
                  className="h-12 w-18 shrink-0 rounded-lg border border-border object-cover"
                />
              )}
              <div className="min-w-0">
                <div className="truncate font-display text-sm font-semibold text-ink">
                  {cert.title}
                </div>
                <div className="mt-0.5 text-xs text-ink-secondary">
                  {cert.issuer}{' '}
                  <span className="tabular-mono text-ink-muted">· {cert.date}</span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(cert, idx)}
                className="pressable inline-flex items-center gap-1 rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Edit</span>
              </button>

              {confirmDeleteId === cert.id ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDelete(cert.id)}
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
                  aria-label={`Delete ${cert.title}`}
                  onClick={() => setConfirmDeleteId(cert.id)}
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
