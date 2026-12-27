import "server-only";
import { createClient } from "@/lib/supabase/server";

// Database membership is authoritative; never trust browser storage or user metadata.
export async function getAdminAccess() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { supabase, user: null, isAdmin: false };
  const { data, error: roleError } = await supabase.rpc("is_store_admin");
  return { supabase, user, isAdmin: !roleError && data === true };
}
