import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// Server-only helper for server functions: builds a Supabase client that acts as the
// signed-in caller (row-level security applies) and returns who they are.
export async function getCallerFromAuthHeader(
  authHeader: string | undefined,
): Promise<{ supabase: SupabaseClient<Database>; user: User }> {
  if (!authHeader) throw new Error("No authorization header provided");
  const url = process.env["SUPABASE_URL"] ?? import.meta.env.VITE_SUPABASE_URL;
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ??
    process.env["SUPABASE_ANON_KEY"] ??
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Backend is not configured");
  const supabase = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authHeader } },
  });
  const { data, error } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));
  if (error) throw new Error(`Authentication error: ${error.message}`);
  if (!data.user?.email) throw new Error("User not authenticated or email not available");
  return { supabase, user: data.user };
}
