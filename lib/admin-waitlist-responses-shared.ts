/** Client-safe types for admin waitlist table (no server imports). */

export const ADMIN_WAITLIST_DEFAULT_PAGE_SIZE = 10;
export const ADMIN_WAITLIST_MAX_PAGE_SIZE = 50;

export type AdminWaitlistRowDto = {
  id: string | null;
  createdAt: string | null;
  submittedAt: string;
  name: string;
  email: string;
  instagram: string;
  source: string;
};
