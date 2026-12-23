/**
 * The host page lives at /admin/<ADMIN_KEY>. Set ADMIN_KEY as an environment
 * variable in Vercel. Locally (npm run dev) it defaults to "dev".
 * If ADMIN_KEY is not set in production, the host page is disabled.
 */
export function isAdminKey(key: string) {
  const expected =
    process.env.ADMIN_KEY ??
    (process.env.NODE_ENV === "development" ? "dev" : undefined);
  return !!expected && key === expected;
}
