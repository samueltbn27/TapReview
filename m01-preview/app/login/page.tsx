import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { login } from "@/app/auth/actions";
import { AuthForm } from "@/components/business/auth-form";
import { merchantDestination, paidPlan } from "@/lib/subscription/selection";
import { getIdentity } from "@/lib/auth/identity";

export const metadata: Metadata = { title: "Masuk · TapReview" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ pesan?: string; plan?: string }> }) {
  const { pesan, plan } = await searchParams;
  const identity = await getIdentity();
  if (identity && pesan !== "keluar") redirect(identity.role === "super_admin" ? "/admin" : merchantDestination(plan));
  return <AuthForm mode="login" action={login} notice={pesan} plan={paidPlan(plan)} />;
}
