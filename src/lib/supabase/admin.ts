import { createClient } from "@supabase/supabase-js";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  return (
    Boolean(url) &&
    Boolean(key) &&
    !url.includes("your-project-id") &&
    !key.includes("your-supabase")
  );
}

/**
 * Server-only admin client using service role key when configured.
 * Returns null if service role key is missing.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (
    !url ||
    !serviceKey ||
    url.includes("your-project-id") ||
    serviceKey.includes("your-supabase")
  ) {
    return null;
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
