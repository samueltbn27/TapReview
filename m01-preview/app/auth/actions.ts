"use server";

import { redirect } from "next/navigation";
import { createUserClient } from "@/lib/supabase/server-user";
import { tapreviewOrigin } from "@/lib/supabase/user-config";
import { businessName, credentials } from "@/lib/auth/forms";
import { authDestination, merchantDestination, paidPlan } from "@/lib/subscription/selection";
import { onboardMerchant } from "@/lib/auth/merchant";

function readCredentials(formData: FormData) {
  const email = formData.get("email");
  return credentials.safeParse({
    email: typeof email === "string" ? email.trim() : email,
    password: formData.get("password"),
  });
}

export async function login(formData: FormData) {
  const plan = paidPlan(formData.get("plan"));
  const parsed = readCredentials(formData);
  if (!parsed.success) redirect(authDestination("/login", plan, "format"));
  const supabase = await createUserClient();
  if (!supabase) redirect(authDestination("/login", plan, "layanan"));

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) redirect(authDestination("/login", plan, "masuk"));

  redirect(merchantDestination(plan));
}

export async function register(formData: FormData) {
  const plan = paidPlan(formData.get("plan"));
  const parsed = readCredentials(formData);
  const name = businessName.safeParse(formData.get("businessName"));
  if (!parsed.success || !name.success) redirect(authDestination("/register", plan, "format"));
  const supabase = await createUserClient();
  if (!supabase) redirect(authDestination("/register", plan, "layanan"));

  const suppliedOrigin = tapreviewOrigin();
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const callback = suppliedOrigin ? new URL(`${basePath}/auth/callback`, suppliedOrigin) : null;
  if (callback && plan) callback.searchParams.set("plan", plan);
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: {
      data: { proposed_business_name: name.data },
      ...(callback ? { emailRedirectTo: callback.href } : {}),
    },
  });
  if (error) {
    if (error.code === "email_address_invalid") redirect(authDestination("/register", plan, "email_tidak_valid"));
    if (error.code === "over_email_send_rate_limit") redirect(authDestination("/register", plan, "batas_email"));
    redirect(authDestination("/register", plan, "daftar"));
  }
  if (!data.session) redirect(authDestination("/login", plan, "verifikasi"));

  const onboarding = await onboardMerchant(supabase, name.data);
  if (onboarding.error) redirect("/dashboard?pesan=gagal");
  await supabase.auth.signOut({ scope: "local" });
  redirect(authDestination("/login", plan, "terdaftar"));
}

export async function logout() {
  const supabase = await createUserClient();
  if (!supabase) redirect("/login");
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) redirect("/login?pesan=keluar");
  redirect("/login");
}
