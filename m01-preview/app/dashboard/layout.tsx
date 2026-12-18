import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/business/dashboard-shell";
import { getOwnedBusiness } from "@/lib/auth/identity";

export const metadata: Metadata = { title: "Dashboard bisnis · TapReview" };

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { business } = await getOwnedBusiness();
  return <DashboardShell name={business?.name ?? "Siapkan bisnis"}>{children}</DashboardShell>;
}
