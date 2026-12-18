import { Info } from "lucide-react";
import { Action } from "@/components/landing/action";
import { PricingEstimator } from "@/components/landing/pricing-estimator";
import { SectionHeading } from "@/components/landing/section-heading";
import { PlanFeatures } from "@/components/subscription/plan-features";
import { planDescriptions, planFeatures, type Plan } from "@/config/plans";
import { planCheckoutHref } from "@/config/site";
import { formatRupiah } from "@/data/marketing";

const comparison: ReadonlyArray<{ name: string; value: (plan: Plan) => string }> = [
  { name: "Harga per bulan", value: (plan) => formatRupiah(plan.monthlyPrice) },
  { name: "Titik akses aktif", value: (plan) => String(plan.accessPointLimit) },
  ...planFeatures.map(({ id, label }) => ({
    name: label,
    value: (plan: Plan) => plan.entitlements[id] ? "Termasuk" : "Belum termasuk",
  })),
  { name: "Multi-cabang", value: (plan) => plan.multiBranch === "planned" ? "Direncanakan" : "Belum termasuk" },
];

function PricingCards({ plans }: { plans: readonly Plan[] }) {
  return (
    <div className="pricing-grid">
      {plans.map((plan) => {
        const recommended = plan.id === "pro";

        return (
          <article className={recommended ? "plan plan-recommended" : "plan"} key={plan.id}>
            <div className="plan-heading"><h3>{plan.name}</h3>{recommended && <span>Rekomendasi</span>}</div>
            <p className="plan-price"><strong>{formatRupiah(plan.monthlyPrice)}</strong><span>/bulan</span></p>
            <p className="plan-summary">{planDescriptions[plan.id]}</p>
            <Action href={planCheckoutHref(plan.id)} variant={recommended ? "primary" : "outline"} arrow>{plan.id === "free" ? "Mulai Gratis" : `Pilih ${plan.name}`}</Action>
            <PlanFeatures plan={plan} />
          </article>
        );
      })}
    </div>
  );
}

export function Pricing({ plans }: { plans: readonly Plan[] }) {
  return (
    <section className="section section-soft" id="harga" aria-labelledby="pricing-title" tabIndex={-1}>
      <div className="container-shell" id="pricing">
        <SectionHeading id="pricing-title" eyebrow="Paket & harga" title="Pilih paket sesuai skala bisnis." intro="Sesuaikan kapasitas dengan jumlah meja atau titik layanan aktif di bisnismu." />
        {plans.length ? <>
          <PricingCards plans={plans} />
          <PricingComparison plans={plans} />
          <PricingEstimator plans={plans} />
        </> : <p role="status">Katalog paket belum tersedia.</p>}
        <p className="note"><Info size={19} aria-hidden="true" /><span>Harga merupakan estimasi langganan perangkat lunak. Perangkat NFC dan layanan tambahan memiliki biaya terpisah.</span></p>
      </div>
    </section>
  );
}

function PricingComparison({ plans }: { plans: readonly Plan[] }) {
  return (
    <section className="pricing-comparison-section" id="bandingkan" aria-labelledby="pricing-comparison-title" tabIndex={-1}>
      <h3 id="pricing-comparison-title">Bandingkan paket</h3>
      <div className="pricing-comparison desktop-content">
        <table>
          <caption className="sr-only">Harga, titik akses aktif, dan fitur setiap paket</caption>
          <thead><tr><th scope="col">Fitur</th>{plans.map((plan) => <th scope="col" key={plan.id}>{plan.name}</th>)}</tr></thead>
          <tbody>{comparison.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}</th>
              {plans.map((plan) => <td key={plan.id}>{row.value(plan)}</td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="pricing-comparison-mobile mobile-content">
        {comparison.map((row) => (
          <div key={row.name}>
            <h4>{row.name}</h4>
            <dl>
              {plans.map((plan) => (
                <div key={plan.id}>
                  <dt>{plan.name}</dt>
                  <dd>{row.value(plan)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
