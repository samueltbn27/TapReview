import { Check, ChevronDown, Info } from "lucide-react";
import { Action } from "@/components/landing/action";
import { SectionHeading } from "@/components/landing/section-heading";
import { accessHref } from "@/config/site";
import { formatRupiah, plans } from "@/data/marketing";

const comparison = [
  { name: "Titik akses", values: plans.map((plan) => String(plan.accessPoints)) },
  { name: "Feedback", values: plans.map((plan) => plan.feedback) },
  { name: "Dashboard", values: plans.map((plan) => plan.analytics) },
  { name: "Analitik menu", values: plans.map((plan) => plan.menuAnalytics ? "Termasuk" : "—") },
  { name: "Multi-cabang", values: plans.map((plan) => plan.multiBranch) },
];

export function Pricing() {
  return (
    <section className="section section-soft" id="harga" aria-labelledby="pricing-title" tabIndex={-1}>
      <div className="container-shell">
        <SectionHeading id="pricing-title" eyebrow="Paket & harga" title="Pilih paket sesuai skala bisnis." intro="Mulai dari satu titik feedback dan tambah kapasitas saat jumlah meja atau titik layanan bertambah." />
        <div className="pricing-grid">
          {plans.map((plan) => (
            <article className={plan.recommended ? "plan plan-recommended" : "plan"} key={plan.name}>
              <div className="plan-heading"><h3>{plan.name}</h3>{plan.recommended && <span>Recommended</span>}</div>
              <p className="plan-price"><strong>{formatRupiah(plan.price)}</strong><span>/bulan</span></p>
              <p className="plan-summary">{plan.summary}</p>
              <ul>
                <li><Check /> Maksimal {plan.accessPoints} titik akses</li>
                <li><Check /> {plan.feedback}</li>
                <li><Check /> {plan.analytics}</li>
                {plan.menuAnalytics && <li><Check /> Analitik menu</li>}
                {plan.multiBranch !== "—" && <li><Check /> Multi-cabang ({plan.multiBranch.toLowerCase()})</li>}
              </ul>
              <Action href={accessHref(plan.target)} variant={plan.recommended ? "primary" : "outline"} arrow>{plan.action}</Action>
            </article>
          ))}
        </div>
        <div className="pricing-comparison desktop-content">
          <table>
            <caption>Perbandingan paket</caption>
            <thead><tr><th scope="col">Fitur</th>{plans.map((plan) => <th scope="col" key={plan.name}>{plan.name}</th>)}</tr></thead>
            <tbody>{comparison.map((row) => (
              <tr key={row.name}>
                <th scope="row">{row.name}</th>
                {row.values.map((value, index) => <td key={plans[index].name}>{value === "—" ? <span aria-label="Belum termasuk">—</span> : value}</td>)}
              </tr>
            ))}</tbody>
          </table>
        </div>
        <details className="pricing-comparison mobile-content mobile-disclosure">
          <summary>Bandingkan paket <ChevronDown size={20} aria-hidden="true" /></summary>
          <div className="pricing-comparison-mobile">
            {comparison.map((row) => (
              <div key={row.name}>
                <h3>{row.name}</h3>
                <dl>
                  {row.values.map((value, index) => (
                    <div key={plans[index].name}>
                      <dt>{plans[index].name}</dt>
                      <dd>{value === "-" ? "Belum termasuk" : value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </details>
        <p className="note"><Info size={19} aria-hidden="true" /><span>Harga di atas merupakan rancangan langganan perangkat lunak. Produk NFC dan layanan tambahan memiliki biaya terpisah.</span></p>
      </div>
    </section>
  );
}
