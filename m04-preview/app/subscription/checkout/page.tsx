import { Building2, CreditCard, QrCode, Wallet } from "lucide-react";
import { redirect } from "next/navigation";
import { BusinessProfileFields } from "@/components/subscription/business-profile-fields";
import { PreviewForm } from "@/components/subscription/preview-form";
import { SubscriptionSplit } from "@/components/subscription/subscription-split";
import { planCheckoutHref, pricingHref } from "@/config/site";
import { getPaidPlan, paymentMethods, type PaymentMethod } from "@/config/subscription";
import { formatRupiah } from "@/data/marketing";
import { beginPreviewPayment } from "../actions";

export const metadata = { title: "Checkout langganan" };

const methodIcons = { qris: QrCode, wallet: Wallet, bank: Building2, card: CreditCard };
const methodKeys = Object.keys(paymentMethods) as PaymentMethod[];

export default async function SubscriptionCheckout({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan: requested } = await searchParams;
  if (requested === "free") redirect(planCheckoutHref("free"));
  const plan = getPaidPlan(requested);
  if (!plan) redirect(pricingHref);

  return (
    <SubscriptionSplit plan={plan} title="Pembayaran" intro="Isi data bisnis dan pilih metode pembayaran simulasi.">
      <PreviewForm key={plan.id} submitAction={beginPreviewPayment.bind(null, plan.id)} submitLabel="Bayar dalam simulasi">
        <div className="checkout-business-fields">
          <BusinessProfileFields mode="checkout" />
        </div>
        <fieldset className="checkout-methods" aria-describedby="payment-preview-note">
          <legend>Metode pembayaran</legend>
          <div className="checkout-method-grid">
            {methodKeys.map((method) => {
              const Icon = methodIcons[method];
              return (
                <label key={method}>
                  <input type="radio" name="paymentMethod" value={method} required />
                  <Icon size={19} aria-hidden="true" />
                  <span>{paymentMethods[method].label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <dl className="checkout-total"><dt>Total biaya</dt><dd>{formatRupiah(plan.monthlyPrice)}</dd></dl>
        <p className="subscription-note" id="payment-preview-note">Mode simulasi. Gunakan data bisnis fiktif. Simulasi tidak menagih dana atau mengaktifkan paket berbayar.</p>
      </PreviewForm>
    </SubscriptionSplit>
  );
}
