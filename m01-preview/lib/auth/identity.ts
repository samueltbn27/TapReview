import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createUserClient } from "@/lib/supabase/server-user";

export type Role = "business_owner" | "super_admin";

export const getIdentity = cache(async () => {
  const supabase = await createUserClient();
  if (!supabase) return null;
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;

  const profile = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile.error) throw new Error("Profil pengguna tidak dapat dimuat.");
  const role: Role | null = profile.data?.role === "super_admin"
    ? "super_admin"
    : profile.data?.role === "business_owner" ? "business_owner" : null;

  return { supabase, user, role };
});

export async function requireIdentity() {
  const identity = await getIdentity();
  if (!identity) redirect("/login");
  return identity;
}

export async function requireAdmin() {
  const identity = await requireIdentity();
  if (identity.role !== "super_admin") redirect("/dashboard?akses=ditolak");
  return identity;
}

export const getOwnedBusiness = cache(async () => {
  const identity = await requireIdentity();
  if (identity.role === "super_admin") redirect("/admin");
  const result = await identity.supabase
    .from("businesses")
    .select("id,name,status")
    .eq("owner_id", identity.user.id)
    .maybeSingle();
  if (result.error) throw new Error("Bisnis pengguna tidak dapat dimuat.");
  return { ...identity, business: result.data };
});

export async function requireOwnedBusiness() {
  const owner = await getOwnedBusiness();
  if (!owner.business) redirect("/dashboard");
  return { ...owner, business: owner.business };
}
