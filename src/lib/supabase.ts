import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * Shared Supabase project (Vaibes) uses two app schemas:
 * - `vaibes` → agency site
 * - `ivy_dc` → this portfolio CMS
 */
export const SUPABASE_CMS_SCHEMA = "ivy_dc";
export const SUPABASE_VAIBES_SCHEMA = "vaibes";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Supabase consumes the implicit callback before the lazy inbox page mounts.
function inboxCallback() {
  if (typeof window === "undefined" || window.location.pathname !== "/admin/recados") return null;
  const params = new URLSearchParams(window.location.hash.slice(1));
  if (params.has("error") || new URLSearchParams(window.location.search).has("error")) return "";
  return params.get("type") === "recovery" ? params.get("access_token") ?? "" : null;
}
let callbackToken = inboxCallback();

// Cast: supabase-js defaults the client generic to schema "public".
export const supabase = (
  isSupabaseConfigured
    ? createClient(supabaseUrl!, supabaseAnonKey!, {
        db: { schema: SUPABASE_CMS_SCHEMA },
      })
    : null
) as SupabaseClient | null;

export const inboxRecovery = callbackToken === null ? null : (async () => {
  try {
    const result = await supabase?.auth.getSession();
    const session = result?.data.session;
    return session && callbackToken && session.access_token === callbackToken ? session.user.id : null;
  } catch {
    return null;
  } finally {
    callbackToken = null;
    window.history.replaceState(window.history.state, "", "/admin/recados");
  }
})();
