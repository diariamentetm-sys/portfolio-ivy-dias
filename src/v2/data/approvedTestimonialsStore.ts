import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import {
  approvedTestimonials,
  type ApprovedTestimonial,
} from "./approvedTestimonials";

type PublicTestimonialRow = {
  id: string;
  name: string;
  role: string | null;
  message: string;
};

let remoteNotes: ApprovedTestimonial[] | null = null;
const listeners = new Set<() => void>();

function publish(notes: ApprovedTestimonial[]) {
  remoteNotes = notes;
  listeners.forEach((listener) => listener());
}

export function currentApprovedTestimonials(): readonly ApprovedTestimonial[] {
  return remoteNotes ?? approvedTestimonials;
}

export async function loadApprovedTestimonials(): Promise<readonly ApprovedTestimonial[]> {
  if (!supabase || !isSupabaseConfigured) return currentApprovedTestimonials();

  const { data, error } = await supabase
    .schema("public")
    .from("portfolio_testimonials_public")
    .select("id, name, role, message")
    .order("created_at", { ascending: true });

  if (error || !data) return currentApprovedTestimonials();

  publish(
    (data as PublicTestimonialRow[]).map((row) => ({
      id: row.id,
      name: row.name,
      role: row.role?.trim() || undefined,
      quote: row.message,
    })),
  );
  return currentApprovedTestimonials();
}

export function useApprovedTestimonials() {
  const [notes, setNotes] = useState(currentApprovedTestimonials);

  useEffect(() => {
    const sync = () => setNotes(currentApprovedTestimonials());
    listeners.add(sync);
    void loadApprovedTestimonials();
    return () => {
      listeners.delete(sync);
    };
  }, []);

  return notes;
}
