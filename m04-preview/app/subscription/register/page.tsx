import { redirect } from "next/navigation";
import { BusinessProfileFields } from "@/components/subscription/business-profile-fields";
import { PreviewForm } from "@/components/subscription/preview-form";
import { PreviewPanel } from "@/components/subscription/preview-panel";
import { getAvailablePlan } from "@/config/plans";
import { planCheckoutHref, pricingHref } from "@/config/site";
import { getPreviewSession } from "@/lib/subscription-preview";
import { registerPreview } from "../actions";

export const metadata = { title: "Registrasi bisnis" };

export default async function SubscriptionRegistration({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan: requested } = await searchParams;
  const plan = getAvailablePlan(requested);
  if (!plan) redirect(pricingHref);
  if (plan.id !== "free") redirect(planCheckoutHref(plan.id));

  const session = await getPreviewSession();
  if (session?.freeActive) redirect("/subscription/merchant");

  return (
    <PreviewPanel
      title="Daftar dan aktifkan Free"
      intro="Buat profil bisnis untuk mengaktifkan Free dan masuk ke Merchant Dashboard preview."
    >
      <PreviewForm submitAction={registerPreview} submitLabel="Aktifkan Free">
        <BusinessProfileFields email={session?.email} businessName={session?.businessName} />
        <p className="subscription-note">Preview lokal. Gunakan data bisnis fiktif.</p>
      </PreviewForm>
    </PreviewPanel>
  );
}
