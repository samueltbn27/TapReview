import { ArrowLeft, Building2, CreditCard, QrCode, Wallet } from "lucide-react";
import { redirect } from "next/navigation";
import { Action } from "@/components/landing/action";
import { Brand } from "@/components/landing/brand";
import { BusinessProfileFields } from "@/components/subscription/business-profile-fields";
import { PlanFeatures } from "@/components/subscription/plan-features";
import { PreviewForm } from "@/components/subscription/preview-form";
import { planDescriptions } from "@/config/plans";
import { planCheckoutHref, pricingHref } from "@/config/site";
import { getPaidPlan, monthlyPeriod, paymentMethods, type PaymentMethod } from "@/config/subscription";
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
    <main className="checkout-split">
      <section className="checkout-plan" aria-labelledby="checkout-plan-title">
        <div className="checkout-plan-content">
          <div className="checkout-plan-header">
            <Brand />
            <Action href={pricingHref} variant="ghost" size="compact"><ArrowLeft size={16} aria-hidden="true" /> Harga</Action>
          </div>
          <div>
            <h1 id="checkout-plan-title">Paket {plan.name}</h1>
            <p className="checkout-price"><strong>{formatRupiah(plan.monthlyPrice)}</strong><span>/ bulan</span></p>
            <p className="checkout-description">{planDescriptions[plan.id]}</p>
            <dl className="checkout-period"><dt>Periode langganan</dt><dd>{monthlyPeriod}</dd></dl>
          </div>
          <div className="checkout-features">
            <h2>Fitur yang termasuk</h2>
            <PlanFeatures plan={plan} />
          </div>
        </div>
      </section>

      <section className="checkout-payment" aria-labelledby="checkout-payment-title">
        <div className="checkout-payment-content">
          <h2 id="checkout-payment-title">Pembayaran</h2>
          <p className="subscription-intro">Isi data bisnis dan pilih metode pembayaran simulasi.</p>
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
        </div>
      </section>
    </main>
  );
}
