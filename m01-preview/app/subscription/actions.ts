"use server";

import { redirect } from "next/navigation";
import { requireOwnedBusiness } from "@/lib/auth/identity";
import { simulateSubscription, simulationEnabled, simulationInput } from "@/lib/subscription/simulation";

export async function runSimulation(formData: FormData) {
  if (!simulationEnabled()) redirect("/dashboard/subscription");
  const { business, user } = await requireOwnedBusiness();
  const input = simulationInput.safeParse({
    planId: formData.get("planId"), outcome: formData.get("outcome"),
    reference: formData.get("reference"), method: formData.get("method"),
  });
  if (!input.success) redirect("/dashboard/subscription?pesan=masukan");
  const { error } = await simulateSubscription(business.id, user.id, input.data);
  if (error) redirect(`/subscription/checkout?plan=${input.data.planId}&pesan=gagal`);
  redirect(`/subscription/success?referensi=${input.data.reference}`);
}
