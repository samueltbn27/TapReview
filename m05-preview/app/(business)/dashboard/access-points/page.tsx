import { redirect } from "next/navigation";

import { AccessPointManager } from "@/components/access-points/access-point-manager";
import { PageHeader } from "@/components/ui/page-header";
import {
  APP_URL,
  IS_APP_URL_CONFIGURED,
} from "@/lib/config";
import { getDemoState } from "@/lib/mock/store";
import { getDemoSession } from "@/lib/session";
import { listAccessPoints } from "@/services/access-point.service";

export default async function BusinessAccessPointsPage() {
  const session = await getDemoSession();

  if (!session || session.kind !== "owner") {
    redirect("/demo-login");
  }

  const business = getDemoState().businesses.find(
    (item) => item.id === session.businessId,
  );
  const { points, usage } = listAccessPoints(session.businessId);

  return (
    <>
      <PageHeader
        title="Titik akses"
        description="Kelola meja, area, dan QR takeaway. NFC dan QR berbagi token yang sama sehingga dihitung satu titik."
      />

      <AccessPointManager
        businessId={session.businessId}
        businessName={business?.name ?? "Bisnis"}
        initialPoints={points}
        initialUsage={usage}
        appUrl={APP_URL}
        appUrlConfigured={IS_APP_URL_CONFIGURED}
        businessStatus={business?.status ?? "active"}
      />
    </>
  );
}
