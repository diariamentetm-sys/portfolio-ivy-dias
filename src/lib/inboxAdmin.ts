import { isSupabaseConfigured, supabase } from "./supabase";

export type InboxStatus = "pending" | "approved" | "archived";
export type InboxKind = "contact" | "testimonial";

export type InboxMessage = {
  id: string;
  created_at: string;
  kind: InboxKind;
  name: string;
  email: string;
  role: string;
  message: string;
  locale: "pt" | "en";
  status: InboxStatus;
};

function inboxClient() {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error("Supabase is not configured");
  }
  return supabase;
}

export async function signInInboxAdmin(email: string, password: string) {
  const client = inboxClient();
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signOutInboxAdmin() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getInboxAdminSession() {
  if (!supabase || !isSupabaseConfigured) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function isInboxAdmin() {
  const client = inboxClient();
  const { data: sessionData } = await client.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) return false;

  const { data, error } = await client
    .schema("public")
    .from("portfolio_inbox_admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}

export async function listInboxMessages(): Promise<InboxMessage[]> {
  const client = inboxClient();
  const { data, error } = await client
    .schema("public")
    .from("portfolio_inbox")
    .select("id, created_at, kind, name, email, role, message, locale, status")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as InboxMessage[];
}

export async function updateInboxStatus(id: string, status: InboxStatus) {
  const client = inboxClient();
  const { error } = await client
    .schema("public")
    .from("portfolio_inbox")
    .update({ status })
    .eq("id", id);

  if (error) throw error;
}
