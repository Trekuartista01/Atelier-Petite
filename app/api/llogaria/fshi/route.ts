import { z } from "zod";
import { sq } from "@/content/sq";
import { getCurrentUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/server/supabase-admin";
import { rateLimit } from "@/lib/server/rate-limit";

const bodySchema = z.object({ confirm: z.string() });

/**
 * POST /api/llogaria/fshi: deletes the signed-in user's account.
 *  - Same-origin JSON only (CSRF: a cross-site form can't send application/json, and Origin must match).
 *  - The user must have typed the confirmation word (sq.account.profile.deleteWord).
 *  - auth.admin.deleteUser (service role, lib/server/) removes the auth user; the profile, addresses,
 *    wishlist and reviews cascade; orders stay for accounting with user_id = null.
 * Then the session cookies are cleared.
 */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin || !request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  if (!(await rateLimit("deleteAccount", user.id))) return Response.json({ error: "rate_limited" }, { status: 429 });

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success || body.data.confirm.trim().toUpperCase() !== sq.account.profile.deleteWord) {
    return Response.json({ error: "confirmation_required" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return Response.json({ error: "not_configured" }, { status: 503 });
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return Response.json({ error: "delete_failed" }, { status: 500 });

  // The user no longer exists; clear this browser's session cookies (local scope, no server call needed).
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut({ scope: "local" });

  return Response.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
