import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Action } from "@/components/landing/action";
import { Brand } from "@/components/landing/brand";
import { PlanFeatures } from "@/components/subscription/plan-features";
import { planDescriptions, type Plan } from "@/config/plans";
import { pricingHref } from "@/config/site";
import { monthlyPeriod } from "@/config/subscription";
import { formatRupiah } from "@/data/marketing";

export function SubscriptionSplit({ plan, title, intro, children }: {
  plan: Plan;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  const isFree = plan.id === "free";
  const PlanTitle = isFree ? "p" : "h1";
  const FeaturesTitle = isFree ? "p" : "h2";
  const FormTitle = isFree ? "h1" : "h2";

  return (
    <main className={isFree ? "checkout-split checkout-registration" : "checkout-split"}>
      <section className="checkout-plan" aria-labelledby="checkout-plan-title">
        <div className="checkout-plan-content">
          <div className="checkout-plan-header">
            <Brand />
            <Action href={pricingHref} variant="ghost" size="compact"><ArrowLeft size={16} aria-hidden="true" /> Harga</Action>
          </div>
          <div>
            <PlanTitle className="checkout-plan-title" id="checkout-plan-title">Paket {plan.name}</PlanTitle>
            <p className="checkout-price"><strong>{formatRupiah(plan.monthlyPrice)}</strong><span>/ bulan</span></p>
            {!isFree && (
              <>
                <p className="checkout-description">{planDescriptions[plan.id]}</p>
                <dl className="checkout-period"><dt>Periode langganan</dt><dd>{monthlyPeriod}</dd></dl>
              </>
            )}
          </div>
          <div className="checkout-features">
            <FeaturesTitle className="checkout-features-title">Fitur yang termasuk</FeaturesTitle>
            <PlanFeatures plan={plan} />
          </div>
        </div>
      </section>

      <section className="checkout-payment" aria-labelledby="checkout-payment-title">
        <div className="checkout-payment-content">
          <FormTitle className="checkout-form-title" id="checkout-payment-title">{title}</FormTitle>
          <p className="subscription-intro">{intro}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
