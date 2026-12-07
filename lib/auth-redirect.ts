const BASE = "https://same-site.invalid";

/**
 * Only allow same-site relative paths as post-login destinations (no open redirects). Safe on server and client.
 *
 * Resolved the way a browser would: URL parsing drops tabs/newlines and treats "\" like "/", so inputs such as
 * "/\t/evil.com" or "/\\evil.com" become "//evil.com" (another site). Anything that doesn't stay on our origin
 * falls back. Returns path + query + hash only.
 */
export function safeReturnPath(raw: string | null | undefined, fallback = "/llogaria"): string {
  if (!raw || !raw.startsWith("/")) return fallback;
  let url: URL;
  try {
    url = new URL(raw, BASE);
  } catch {
    return fallback;
  }
  if (url.origin !== BASE) return fallback;
  return url.pathname + url.search + url.hash;
}
