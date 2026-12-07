import "server-only";
import { timingSafeEqual } from "node:crypto";

/** Constant-time comparison of a request's shared secret with the expected one. */
export function secretMatches(given: string | null | undefined, expected: string): boolean {
  if (!given || !expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
