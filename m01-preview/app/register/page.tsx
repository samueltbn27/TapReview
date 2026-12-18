import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { register } from "@/app/auth/actions";
import { SubscriptionSummary } from "@/components/subscription/subscription-summary";
import { readPlanCatalog } from "@/lib/subscription/catalog";
import { AuthForm } from "@/components/business/auth-form";
import { merchantDestination, paidPlan } from "@/lib/subscription/selection";
import { getIdentity } from "@/lib/auth/identity";

export const metadata: Metadata = { title: "Daftar bisnis · TapReview" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ pesan?: string; plan?: string }> }) {
  const { pesan, plan } = await searchParams;
  const identity = await getIdentity();
  if (identity) redirect(identity.role === "super_admin" ? "/admin" : merchantDestination(plan));
  const free = (await readPlanCatalog())?.find(({ id }) => id === "free");
  return <AuthForm mode="register" action={register} notice={pesan} plan={paidPlan(plan)} summary={free && <SubscriptionSummary plan={free} />} />;
}
