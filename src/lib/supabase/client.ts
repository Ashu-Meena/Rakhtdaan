// ========================================================
// RAKTDAAN / BLOODCONNECT - SUPABASE BROWSER CLIENT
// Includes automatic graceful fallback for local development preview
// ========================================================

import { createBrowserClient } from '@supabase/ssr';

export const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && 
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
  !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-supabase-url') &&
  !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id')
);

export function createClient() {
  if (!isSupabaseConfigured) {
    return null;
  }
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
