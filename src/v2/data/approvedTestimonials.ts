export type ApprovedTestimonial = {
  id: string;
  name: string;
  quote: string;
  role?: string;
};

/** Public entries only. Add reviewed notes here in their original language; never include email addresses. */
export const approvedTestimonials: readonly ApprovedTestimonial[] = [];
