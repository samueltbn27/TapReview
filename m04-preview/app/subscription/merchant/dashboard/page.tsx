import { redirect } from "next/navigation";
import { Action } from "@/components/landing/action";
import { PreviewPanel } from "@/components/subscription/preview-panel";
import { plans } from "@/config/plans";
import { pricingHref } from "@/config/site";
import { getPreviewSession, getPreviewSubscriptionService } from "@/lib/subscription-preview";

export const metadata = { title: "Merchant Dashboard Preview" };

export default async function MerchantSubscriptionPreview() {
  const session = await getPreviewSession();
  if (!session) redirect(pricingHref);
  const { payment } = session;
  const subscription = await getPreviewSubscriptionService(session).readForMerchant();

  return (
    <PreviewPanel title="Merchant Dashboard" intro="Preview lokal status langganan bisnis.">
      <dl className="subscription-details">
        <div><dt>Nama bisnis</dt><dd>{session.businessName}</dd></div>
        <div><dt>Email bisnis</dt><dd>{session.email}</dd></div>
        <div><dt>Paket aktif</dt><dd>{subscription.planName ? `${subscription.planName} · Aktif di preview` : "Belum ada paket aktif"}</dd></div>
        {subscription.status === "active" && <div><dt>Batas titik akses</dt><dd>{subscription.accessPointLimit} titik aktif</dd></div>}
        {payment?.status === "succeeded" && <div><dt>Simulasi selesai</dt><dd>{plans[payment.planId].name} · Paket berbayar nonaktif</dd></div>}
      </dl>
      <Action href={pricingHref} variant="outline">Kembali ke harga</Action>
    </PreviewPanel>
  );
}
