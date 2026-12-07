/**
 * Request header proxy.ts sets to the current path + query, so server code can build a
 * "come back here after login" link. Always overwritten by the proxy (a client can't inject it),
 * and still passed through safeReturnPath before use.
 */
export const PATHNAME_HEADER = "x-ap-pathname";

/**
 * httpOnly cookie set by /auth/callback after a valid password-recovery link (value = user id),
 * for 15 minutes. /rivendos-fjalekalimin only accepts a new password while it matches the session.
 */
export const RECOVERY_COOKIE = "ap-recovery";
export const RECOVERY_MAX_AGE = 15 * 60;
