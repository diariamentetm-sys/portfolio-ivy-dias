import { isSupabaseConfigured, supabase } from "./supabase";

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  locale: "en" | "pt";
};

export type TestimonialPendingPayload = {
  name: string;
  email: string;
  message: string;
  role?: string;
  locale: "en" | "pt";
};

type InboxKind = "contact" | "testimonial";

type InboxInsert = {
  kind: InboxKind;
  name: string;
  email: string;
  role: string;
  message: string;
  locale: "en" | "pt";
  status: "pending";
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: string, max: number) {
  return value.trim().slice(0, max);
}

function validateInbox(row: InboxInsert): string | null {
  if (!row.name || row.name.length > 120) return "Invalid name";
  if (!row.email || row.email.length > 254 || !EMAIL_PATTERN.test(row.email)) return "Invalid email";
  if (row.role.length > 160) return "Invalid role";
  if (!row.message || row.message.length > 2000) return "Invalid message";
  if (row.locale !== "pt" && row.locale !== "en") return "Invalid locale";
  return null;
}

async function insertInbox(row: InboxInsert): Promise<{ ok: true } | { ok: false; error: string }> {
  const invalid = validateInbox(row);
  if (invalid) return { ok: false, error: invalid };
  if (!supabase || !isSupabaseConfigured) {
    return { ok: false, error: "Inbox is not configured" };
  }

  try {
    const { error } = await supabase.schema("public").from("portfolio_inbox").insert(row);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not reach the inbox" };
  }
}

export async function sendContactMessage(
  payload: ContactPayload,
): Promise<{ ok: true } | { ok: false; error: string }> {
  return insertInbox({
    kind: "contact",
    name: clean(payload.name, 120),
    email: clean(payload.email, 254),
    role: "",
    message: clean(payload.message, 2000),
    locale: payload.locale,
    status: "pending",
  });
}

/** Visitor sticky note → inbox for manual approval into Depoimentos. */
export async function sendTestimonialPending(
  payload: TestimonialPendingPayload,
): Promise<{ ok: true } | { ok: false; error: string }> {
  return insertInbox({
    kind: "testimonial",
    name: clean(payload.name, 120),
    email: clean(payload.email, 254),
    role: clean(payload.role ?? "", 160),
    message: clean(payload.message, 2000),
    locale: payload.locale,
    status: "pending",
  });
}
