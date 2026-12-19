import { redirect } from "next/navigation";

import { BusinessShell } from "@/components/business/business-shell";
import { getDemoState } from "@/lib/mock/store";
import { getDemoSession } from "@/lib/session";
import { getPlanUsage } from "@/services/access-point.service";

export default async function BusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getDemoSession();

  if (!session) {
    redirect("/demo-login");
  }

  if (session.kind === "admin") {
    redirect("/admin");
  }

  const business = getDemoState().businesses.find(
    (item) => item.id === session.businessId,
  );

  if (!business) {
    redirect("/demo-login");
  }

  const usage = getPlanUsage(business.id);

  return (
    <BusinessShell
      sessionLabel={session.label}
      businessName={business.name}
      planName={usage.planName}
    >
      {children}
    </BusinessShell>
  );
}
