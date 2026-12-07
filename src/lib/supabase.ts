import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export const isSupabaseConfigured =
  supabaseUrl.length > 0 && supabaseAnonKey.length > 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export type MediaFolder = 'portraits' | 'projects' | 'certificates' | 'resume';

const BUCKET_NAME = 'portfolio-media';

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

function sanitizeFileName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
}

export async function uploadPortfolioAsset(
  file: File,
  folder: MediaFolder
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your .env variables.');
  }

  let verifiedExt: string | undefined;

  if (folder === 'resume') {
    if (file.type !== 'application/pdf') {
      throw new Error('Only PDF files are allowed for Resume uploads.');
    }
    if (file.size > MAX_PDF_BYTES) {
      throw new Error('Resume PDF must be 10 MB or smaller.');
    }
    verifiedExt = 'pdf';
  } else {
    verifiedExt = ALLOWED_IMAGE_MIMES[file.type];
    if (!verifiedExt) {
      throw new Error('Only JPG, PNG, WebP, or AVIF images are allowed.');
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error('Image must be 5 MB or smaller.');
    }
  }

  const base = sanitizeFileName(file.name.replace(/\.[^/.]+$/, '')) || 'asset';
  const path = `${folder}/${Date.now()}-${base}.${verifiedExt}`;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(path, file, {
      upsert: false,
      contentType: file.type,
    });

  if (error) {
    throw new Error(error.message || 'Failed to upload file to Supabase Storage.');
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);
  return data.publicUrl;
}
