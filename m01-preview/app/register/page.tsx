import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { register } from "@/app/auth/actions";
import { AuthForm } from "@/components/business/auth-form";
import { getIdentity } from "@/lib/auth/identity";

export const metadata: Metadata = { title: "Daftar bisnis · TapReview" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ pesan?: string }> }) {
  const identity = await getIdentity();
  if (identity) redirect(identity.role === "super_admin" ? "/admin" : "/dashboard");
  const { pesan } = await searchParams;
  return <AuthForm mode="register" action={register} notice={pesan} />;
}
