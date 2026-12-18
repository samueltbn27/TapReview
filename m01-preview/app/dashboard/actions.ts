"use server";

import { redirect } from "next/navigation";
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

export async function changeFeedbackStatus(formData: FormData) {
  const { business, supabase } = await requireOwnedBusiness();
  const input = feedbackStatusInput.safeParse({
    feedbackId: formData.get("feedbackId"),
    status: formData.get("status"),
  });
  if (!input.success) redirect("/dashboard/feedback?pesan=masukan");
  const { error } = await supabase.rpc("set_feedback_status", {
    p_business_id: business.id,
    p_feedback_id: input.data.feedbackId,
    p_status: input.data.status,
  });
  redirect(error ? "/dashboard/feedback?pesan=gagal" : "/dashboard/feedback?pesan=sukses");
}
