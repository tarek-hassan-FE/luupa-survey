/**
 * Profile / waitlist CTA after survey success. Override via env for staging.
 */
export function getInstagramWaitlistUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_INSTAGRAM_WAITLIST_URL?.trim();
  if (fromEnv) return fromEnv;
  return "https://www.instagram.com/luupa.eg/";
}
