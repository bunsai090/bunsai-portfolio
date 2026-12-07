import { useRef, useState, type ChangeEvent } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { uploadPortfolioAsset, type MediaFolder } from '@/lib/supabase';

interface MediaUploadButtonProps {
  folder: MediaFolder;
  accept?: string;
  label?: string;
  onUploaded: (publicUrl: string) => void;
}

export function MediaUploadButton({
  folder,
  accept = 'image/jpeg,image/png,image/webp,image/avif',
  label = 'Upload file',
  onUploaded,
}: MediaUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const publicUrl = await uploadPortfolioAsset(file, folder);
      onUploaded(publicUrl);
      toast.success('Uploaded to Supabase Storage');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Upload failed. Check Storage policies.';
      toast.error(message);
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="sr-only"
        aria-label={label}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="pressable inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-2 text-xs font-medium text-ink hover:bg-surface-raised disabled:opacity-60"
      >
        {uploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Upload className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
        )}
        <span>{uploading ? 'Uploading…' : label}</span>
      </button>
    </>
  );
}
