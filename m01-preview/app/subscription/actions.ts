"use server";

import { redirect } from "next/navigation";
import { requireOwnedBusiness } from "@/lib/auth/identity";
import { simulateSubscription, simulationEnabled, simulationInput, simulationSettlement } from "@/lib/subscription/simulation";

function changeNotice(error: { code: string; details: string }) {
  return error.code === "PT409" && error.details === "ACCESS_POINT_LIMIT_REACHED" ? "batas-paket" : "gagal";
}

export async function runSimulation(formData: FormData) {
  if (!simulationEnabled()) redirect("/dashboard/subscription");
  const { business, user } = await requireOwnedBusiness();
  const input = simulationInput.safeParse({
    planId: formData.get("planId"), outcome: formData.get("outcome"),
    reference: formData.get("reference"), method: formData.get("method"),
  });
  if (!input.success) redirect("/dashboard/subscription?pesan=masukan");
  const { error } = await simulateSubscription(business.id, user.id, input.data);
  if (error) redirect(`/subscription/checkout?plan=${input.data.planId}&pesan=${changeNotice(error)}`);
  redirect(`/subscription/success?referensi=${input.data.reference}`);
}

export async function settleSimulation(formData: FormData) {
  if (!simulationEnabled()) redirect("/dashboard/subscription");
  const { business, supabase, user } = await requireOwnedBusiness();
  const input = simulationSettlement.safeParse({
    reference: formData.get("reference"), outcome: formData.get("outcome"),
  });
  if (!input.success) redirect("/dashboard/subscription?pesan=masukan");

  const { reference, outcome } = input.data;
  const { data } = await supabase.from("subscription_transactions")
    .select("plan_id,method").eq("business_id", business.id).eq("reference", reference).maybeSingle();
  const saved = simulationInput.safeParse({ planId: data?.plan_id, method: data?.method, outcome, reference });
  if (!saved.success) redirect("/dashboard/subscription?pesan=gagal");
  const { error } = await simulateSubscription(business.id, user.id, saved.data);
  const receipt = `/subscription/success?referensi=${reference}`;
  redirect(error ? `${receipt}&pesan=${changeNotice(error)}` : receipt);
}

export async function switchToFree() {
  const { business, supabase } = await requireOwnedBusiness();
  const { error } = await supabase.rpc("switch_to_free", { p_business_id: business.id });
  redirect(error ? `/subscription/checkout?plan=free&pesan=${changeNotice(error)}`
    : "/dashboard/subscription?pesan=sukses");
}
