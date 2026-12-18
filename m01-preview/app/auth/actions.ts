"use server";

import { redirect } from "next/navigation";
import { createUserClient } from "@/lib/supabase/server-user";
import { tapreviewOrigin } from "@/lib/supabase/user-config";
import { businessName, credentials } from "@/lib/auth/forms";
import { onboardMerchant } from "@/lib/auth/merchant";

function readCredentials(formData: FormData) {
  const email = formData.get("email");
  return credentials.safeParse({
    email: typeof email === "string" ? email.trim() : email,
    password: formData.get("password"),
  });
}

export async function login(formData: FormData) {
  const parsed = readCredentials(formData);
  if (!parsed.success) redirect("/login?pesan=format");
  const supabase = await createUserClient();
  if (!supabase) redirect("/login?pesan=layanan");

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) redirect("/login?pesan=masuk");

  redirect("/dashboard");
}

export async function register(formData: FormData) {
  const parsed = readCredentials(formData);
  const name = businessName.safeParse(formData.get("businessName"));
  if (!parsed.success || !name.success) redirect("/register?pesan=format");
  const supabase = await createUserClient();
  if (!supabase) redirect("/register?pesan=layanan");

  const suppliedOrigin = tapreviewOrigin();
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: {
      data: { proposed_business_name: name.data },
      ...(suppliedOrigin ? { emailRedirectTo: new URL("/auth/callback", suppliedOrigin).href } : {}),
    },
  });
  if (error) redirect("/register?pesan=daftar");
  if (!data.session) redirect("/login?pesan=verifikasi");

  const onboarding = await onboardMerchant(supabase, name.data);
  if (onboarding.error) redirect("/dashboard?pesan=gagal");
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createUserClient();
  if (!supabase) redirect("/login");
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) redirect("/login?pesan=keluar");
  redirect("/login");
}
