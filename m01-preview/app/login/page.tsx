import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { login } from "@/app/auth/actions";
import { AuthForm } from "@/components/business/auth-form";
import { getIdentity } from "@/lib/auth/identity";

export const metadata: Metadata = { title: "Masuk · TapReview" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ pesan?: string }> }) {
  const { pesan } = await searchParams;
  const identity = await getIdentity();
  if (identity && pesan !== "keluar") redirect(identity.role === "super_admin" ? "/admin" : "/dashboard");
  return <AuthForm mode="login" action={login} notice={pesan} />;
}
