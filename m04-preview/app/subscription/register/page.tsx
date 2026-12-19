import { redirect } from "next/navigation";
import { BusinessProfileFields } from "@/components/subscription/business-profile-fields";
import { PreviewForm } from "@/components/subscription/preview-form";
import { SubscriptionSplit } from "@/components/subscription/subscription-split";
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
    <SubscriptionSplit
      plan={plan}
      title="Mulai dengan TapReview"
      intro="Isi data bisnis untuk mengaktifkan paket Free di preview lokal."
    >
      <PreviewForm submitAction={registerPreview} submitLabel="Daftar Gratis">
        <div className="checkout-business-fields">
          <BusinessProfileFields email={session?.email} businessName={session?.businessName} />
        </div>
        <p className="registration-payment-note">Paket Free tidak memerlukan pembayaran.</p>
        <p className="subscription-note">Preview lokal. Gunakan data bisnis fiktif.</p>
      </PreviewForm>
    </SubscriptionSplit>
  );
}
