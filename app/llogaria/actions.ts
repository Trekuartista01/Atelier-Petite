"use server";

import { z } from "zod";
import { requireUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/server/rate-limit";
import { ADDRESS_COLUMNS, PROFILE_COLUMNS, toAddress, toProfile, type AddressRow, type ProfileRow } from "@/lib/account/mappers";
import { nameField, optionalPhoneField } from "@/lib/validation/auth";
import { addressSchema, type AddressInput } from "@/lib/validation/address";
import type { Address, UserProfile } from "@/types/shop";

/*
 * Account Server Functions. Every one re-checks the session (requireUser), validates its input with
 * zod and writes with the user's own session, so RLS limits it to the user's own rows.
 * Errors come back as a code; the client shows a generic message.
 */

type Result<T> = { ok: true; data: T } | { ok: false; error: "invalid" | "failed" };

const profileUpdateSchema = z.object({ firstName: nameField, lastName: nameField, phone: optionalPhoneField });
const idSchema = z.uuid();

async function session() {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("supabase_not_configured");
  if (!(await rateLimit("accountWrite", user.id))) throw new Error("rate_limited");
  return { user, supabase };
}

/** Name and phone only. The email changes through Supabase Auth (confirmation in both inboxes). */
export async function updateProfileAction(input: z.input<typeof profileUpdateSchema>): Promise<Result<UserProfile>> {
  const parsed = profileUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { user, supabase } = await session();

  const { data, error } = await supabase
    .from("profiles")
    .update({ first_name: parsed.data.firstName, last_name: parsed.data.lastName, phone: parsed.data.phone || null })
    .eq("id", user.id)
    .select(PROFILE_COLUMNS)
    .single<ProfileRow>();
  if (error) return { ok: false, error: "failed" };
  return { ok: true, data: toProfile(data) };
}

const toRow = (a: AddressInput) => ({
  full_name: a.fullName,
  phone: a.phone,
  city: a.city,
  street: a.street,
  postal_code: a.postalCode || null,
  notes: a.notes || null,
});

async function listAddresses(supabase: Awaited<ReturnType<typeof session>>["supabase"], userId: string): Promise<Address[]> {
  const { data, error } = await supabase
    .from("addresses")
    .select(ADDRESS_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .returns<AddressRow[]>();
  if (error) throw new Error("addresses_unavailable");
  return data.map(toAddress);
}

/** Creates an address and returns the new one plus the full list (the default may have moved). */
export async function createAddressAction(input: AddressInput): Promise<Result<{ address: Address; addresses: Address[] }>> {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { user, supabase } = await session();

  const { count } = await supabase.from("addresses").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  const makeDefault = parsed.data.isDefault || !count;

  const { data, error } = await supabase
    .from("addresses")
    .insert({ ...toRow(parsed.data), user_id: user.id, is_default: false })
    .select(ADDRESS_COLUMNS)
    .single<AddressRow>();
  if (error) return { ok: false, error: "failed" };
  if (makeDefault) {
    const { error: defaultError } = await supabase.rpc("set_default_address", { p_address_id: data.id });
    if (defaultError) return { ok: false, error: "failed" };
  }
  const addresses = await listAddresses(supabase, user.id);
  return { ok: true, data: { address: addresses.find((a) => a.id === data.id) ?? toAddress(data), addresses } };
}

export async function updateAddressAction(id: string, input: AddressInput): Promise<Result<Address[]>> {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success || !idSchema.safeParse(id).success) return { ok: false, error: "invalid" };
  const { user, supabase } = await session();

  const { error } = await supabase.from("addresses").update(toRow(parsed.data)).eq("id", id).eq("user_id", user.id);
  if (error) return { ok: false, error: "failed" };
  if (parsed.data.isDefault) {
    const { error: defaultError } = await supabase.rpc("set_default_address", { p_address_id: id });
    if (defaultError) return { ok: false, error: "failed" };
  }
  return { ok: true, data: await listAddresses(supabase, user.id) };
}

/** Deletes an address; if it was the default, the oldest remaining one becomes the default. */
export async function deleteAddressAction(id: string): Promise<Result<Address[]>> {
  if (!idSchema.safeParse(id).success) return { ok: false, error: "invalid" };
  const { user, supabase } = await session();

  const { error } = await supabase.from("addresses").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { ok: false, error: "failed" };
  let addresses = await listAddresses(supabase, user.id);
  if (addresses.length > 0 && !addresses.some((a) => a.isDefault)) {
    await supabase.rpc("set_default_address", { p_address_id: addresses[0].id });
    addresses = await listAddresses(supabase, user.id);
  }
  return { ok: true, data: addresses };
}

export async function setDefaultAddressAction(id: string): Promise<Result<Address[]>> {
  if (!idSchema.safeParse(id).success) return { ok: false, error: "invalid" };
  const { user, supabase } = await session();

  const { error } = await supabase.rpc("set_default_address", { p_address_id: id });
  if (error) return { ok: false, error: "failed" };
  return { ok: true, data: await listAddresses(supabase, user.id) };
}
