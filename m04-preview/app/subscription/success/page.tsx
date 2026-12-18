import { Check } from "lucide-react";
import { redirect } from "next/navigation";
import { Action } from "@/components/landing/action";
import { PaymentDetails } from "@/components/subscription/payment-details";
import { PreviewPanel } from "@/components/subscription/preview-panel";
import { merchantDashboardHref, pricingHref } from "@/config/site";
import { getPreviewPayment } from "@/lib/subscription-preview";

export const metadata = { title: "Simulasi langganan berhasil" };

export default async function SubscriptionSuccess({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const result = await getPreviewPayment(ref);
  if (!result) redirect(pricingHref);
  const { payment, plan } = result;
  if (payment.status !== "succeeded") redirect(`/subscription/payment?ref=${payment.reference}`);

  return (
    <PreviewPanel title="Simulasi pembayaran berhasil" intro={`Simulasi untuk paket ${plan.name} selesai. Status paket berbayar tetap nonaktif.`}>
      <p className="subscription-success-status"><Check size={17} aria-hidden="true" /> Pembayaran simulasi dikonfirmasi</p>
      <PaymentDetails payment={payment} planName={plan.name} />
      <Action href={merchantDashboardHref()} arrow>Buka Merchant Dashboard</Action>
    </PreviewPanel>
  );
}
