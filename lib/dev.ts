/**
 * Milestone 1 review aids (mock-auth toggle, "simulate failed payment").
 * Inlined at build time, so it is safe to read in server and client code.
 * TODO(client): remove NEXT_PUBLIC_DEV_TOOLS from the hosting env before launch.
 */
export const showDevTools = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_DEV_TOOLS === "1";
