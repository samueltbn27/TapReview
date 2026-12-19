import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/business/dashboard-shell";
import { requireAdmin } from "@/lib/auth/identity";

export const metadata: Metadata = { title: "Admin · TapReview" };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return <DashboardShell name="Super admin" admin>{children}</DashboardShell>;
}
