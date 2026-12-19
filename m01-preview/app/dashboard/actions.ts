"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { profileInput } from "@/lib/auth/module-input";
import { getOwnedBusiness, requireOwnedBusiness } from "@/lib/auth/identity";
import { businessName, feedbackStatusInput, menuInput, pointInput } from "@/lib/auth/forms";
import { onboardMerchant } from "@/lib/auth/merchant";

export async function completeOnboarding(formData: FormData) {
  const owner = await getOwnedBusiness();
  if (owner.business) redirect("/dashboard");

  const name = businessName.safeParse(formData.get("businessName"));
  if (!name.success) redirect("/dashboard?pesan=masukan");
  const { error } = await onboardMerchant(owner.supabase, name.data);
  if (error) redirect("/dashboard?pesan=gagal");
  redirect("/dashboard");
}

export async function addMenu(formData: FormData) {
  const { business, supabase } = await requireOwnedBusiness();
  const input = menuInput.safeParse({ name: formData.get("name"), category: formData.get("category") });
  if (!input.success) redirect("/dashboard/menu?pesan=masukan");
  const { error } = await supabase.rpc("create_menu", {
    p_business_id: business.id,
    p_name: input.data.name,
    p_category: input.data.category || null,
  });
  redirect(error ? "/dashboard/menu?pesan=gagal" : "/dashboard/menu?pesan=sukses");
}

export async function addAccessPoint(formData: FormData) {
  const { business, supabase } = await requireOwnedBusiness();
  const input = pointInput.safeParse({ label: formData.get("label"), visitType: formData.get("visitType") });
  if (!input.success) redirect("/dashboard/access-points?pesan=masukan");
  const { error } = await supabase.rpc("create_access_point", {
    p_business_id: business.id,
    p_label: input.data.label,
    p_visit_type: input.data.visitType,
  });
  if (error) redirect(error.code === "PT409" ? "/dashboard/access-points?pesan=batas" : "/dashboard/access-points?pesan=gagal");
  redirect("/dashboard/access-points?pesan=sukses");
}

export async function changeFeedbackStatus(_previous: string | null, formData: FormData): Promise<string | null> {
  const { business, supabase } = await requireOwnedBusiness();
  const input = feedbackStatusInput.safeParse({
    feedbackId: formData.get("feedbackId"),
    status: formData.get("status"),
  });
  if (!input.success) return "masukan";
  const { error } = await supabase.rpc("set_feedback_status", {
    p_business_id: business.id,
    p_feedback_id: input.data.feedbackId,
    p_status: input.data.status,
  });
  if (error) return "gagal";
  revalidatePath("/dashboard/feedback");
  return "sukses";
}

export async function saveProfile(formData: FormData) {
  const { business, supabase } = await requireOwnedBusiness();
  const input = profileInput.safeParse(Object.fromEntries(
    ["name", "category", "logoUrl", "googleReviewUrl"].map((key) => [key, formData.get(key)]),
  ));
  if (!input.success) redirect("/dashboard/settings?pesan=masukan");
  const { name, category, logoUrl, googleReviewUrl } = input.data;
  const result = await supabase.rpc("update_business_profile", {
    p_business_id: business.id, p_name: name, p_category: category,
    p_logo_url: logoUrl, p_google_review_url: googleReviewUrl,
  });
  redirect(result.error ? "/dashboard/settings?pesan=gagal" : "/dashboard/settings?pesan=sukses");
}

export async function saveMenu(formData: FormData) {
  const { business, supabase } = await requireOwnedBusiness();
  const menuId = z.uuid().safeParse(formData.get("menuId"));
  const input = menuInput.safeParse({ name: formData.get("name"), category: formData.get("category") });
  if (!menuId.success || !input.success) redirect("/dashboard/menu?pesan=masukan");
  const result = await supabase.rpc("update_menu", {
    p_business_id: business.id, p_menu_id: menuId.data, p_name: input.data.name,
    p_category: input.data.category || null, p_active: formData.get("active") === "on",
  });
  redirect(result.error ? "/dashboard/menu?pesan=gagal" : "/dashboard/menu?pesan=sukses");
}

export async function saveAccessPoint(formData: FormData) {
  const { business, supabase } = await requireOwnedBusiness();
  const id = z.uuid().safeParse(formData.get("pointId"));
  const input = pointInput.safeParse({ label: formData.get("label"), visitType: formData.get("visitType") });
  if (!id.success || !input.success) redirect("/dashboard/access-points?pesan=masukan");
  const result = await supabase.rpc("update_access_point", {
    p_business_id: business.id, p_access_point_id: id.data, p_label: input.data.label,
    p_visit_type: input.data.visitType, p_active: formData.get("active") === "on",
  });
  const notice = result.error?.code === "PT409" ? "batas" : result.error ? "gagal" : "sukses";
  redirect(`/dashboard/access-points?pesan=${notice}`);
}
