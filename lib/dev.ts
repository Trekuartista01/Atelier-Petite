/**
 * Local review helpers (e.g. "simulate failed payment", "reset demo data"). On in `next dev` only,
 * false in every production build. Dev tools must never grant access to anything.
 */
export const showDevTools = process.env.NODE_ENV === "development";
