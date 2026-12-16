const CONTACT_EMAIL = "ivy.dias.de.campos@gmail.com";

/** FormSubmit AJAX endpoint — first submission triggers an activation email to confirm. */
const FORM_ENDPOINT =
  import.meta.env.VITE_CONTACT_FORM_ENDPOINT?.toString() ||
  `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  locale: "en" | "pt";
};

async function postFormSubmit(
  fields: Record<string, string>,
  requireConfirmation = false,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        ...fields,
        _template: "table",
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return {
        ok: false,
        error: text || `Request failed (${response.status})`,
      };
    }

    if (requireConfirmation) {
      const body: { success?: unknown } | null = await response.json();
      if (body?.success !== true && body?.success !== "true") {
        return { ok: false, error: "FormSubmit did not accept the testimonial" };
      }
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function sendContactMessage(
  payload: ContactPayload,
): Promise<{ ok: true } | { ok: false; error: string }> {
  return postFormSubmit({
    name: payload.name,
    email: payload.email,
    message: payload.message,
    _replyto: payload.email,
    _subject:
      payload.locale === "en"
        ? `Portfolio contact — ${payload.name || "new CX project"}`
        : `Contato do portfólio — ${payload.name || "novo projeto de CX"}`,
  });
}

export type TestimonialPendingPayload = {
  name: string;
  email: string;
  message: string;
  role?: string;
  locale: "en" | "pt";
};

/** Visitor sticky note → inbox for manual approval into Depoimentos. */
export async function sendTestimonialPending(
  payload: TestimonialPendingPayload,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const role = payload.role?.trim() ?? "";
  return postFormSubmit({
    name: payload.name,
    email: payload.email,
    message: payload.message,
    role,
    _replyto: payload.email,
    _subject:
      payload.locale === "en"
        ? `Testimonial pending approval — ${payload.name || "visitor"}`
        : `Depoimento pendente de aprovação — ${payload.name || "visitante"}`,
  }, true);
}
