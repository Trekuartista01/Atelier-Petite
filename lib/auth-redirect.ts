/** Only allow same-site relative paths as post-login destinations (no open redirects). Safe on server and client. */
export function safeReturnPath(raw: string | null | undefined, fallback = "/llogaria"): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  return raw;
}
