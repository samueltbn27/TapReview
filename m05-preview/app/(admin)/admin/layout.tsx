import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { getDemoSession } from "@/lib/session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getDemoSession();

  if (!session || session.kind !== "admin") {
    redirect("/demo-login");
  }

  return <AdminShell sessionLabel={session.label}>{children}</AdminShell>;
}
