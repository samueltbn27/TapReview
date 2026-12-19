import { CircleCheck } from "lucide-react";
import { redirect } from "next/navigation";
import { Action } from "@/components/landing/action";
import { PreviewPanel } from "@/components/subscription/preview-panel";
import { getAvailablePlan } from "@/config/plans";
import { hasPreviewIntegration, merchantDashboardHref, merchantDashboardPreviewHref, pricingHref } from "@/config/site";
import { formatRupiah } from "@/data/marketing";
import { getPreviewSession, getPreviewSubscriptionService } from "@/lib/subscription-preview";

export const metadata = { title: "Langganan berhasil" };

export default async function MerchantSubscriptionConfirmation() {
  const session = await getPreviewSession();
  if (!session) redirect(pricingHref);

  const subscription = await getPreviewSubscriptionService(session).readForMerchant();
  const plan = getAvailablePlan(subscription.planId);
  if (subscription.status !== "active" || !plan) redirect(merchantDashboardPreviewHref);

  return (
    <PreviewPanel
      title="Langganan berhasil"
      intro={`Paket ${plan.name} sudah aktif dalam preview lokal TapReview.`}
      icon={<span className="subscription-success-icon"><CircleCheck size={26} aria-hidden="true" /></span>}
    >
      <dl className="subscription-details">
        <div><dt>Nama bisnis</dt><dd>{session.businessName}</dd></div>
        <div><dt>Email bisnis</dt><dd>{session.email}</dd></div>
        <div><dt>Paket</dt><dd>{plan.name}</dd></div>
        <div><dt>Status langganan</dt><dd>Aktif di preview</dd></div>
        <div><dt>Batas titik akses</dt><dd>{subscription.accessPointLimit} titik aktif</dd></div>
        <div><dt>Biaya</dt><dd>{formatRupiah(plan.monthlyPrice)}/bulan</dd></div>
      </dl>
      <div className="subscription-actions">
        <Action href={merchantDashboardHref()} arrow>Masuk ke Dashboard</Action>
        <Action href="/" variant="outline">Kembali ke Beranda</Action>
      </div>
      {!hasPreviewIntegration("dashboard") && (
        <p className="subscription-note subscription-dashboard-note">Tombol dashboard membuka ringkasan bisnis dalam mode preview.</p>
      )}
    </PreviewPanel>
  );
}
