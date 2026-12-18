"use client";

import { useState } from "react";
import { Action } from "@/components/landing/action";
import type { Plan } from "@/config/plans";
import { planCheckoutHref } from "@/config/site";
import { formatRupiah } from "@/data/marketing";

export function PricingEstimator({ plans }: { plans: readonly Plan[] }) {
  const plansByCapacity = plans.toSorted((a, b) => a.accessPointLimit - b.accessPointLimit);
  const maxPoints = plansByCapacity.at(-1)?.accessPointLimit ?? 0;
  const [points, setPoints] = useState(1);
  const plan = plansByCapacity.find(({ accessPointLimit }) => points <= accessPointLimit);

  if (!plan) return null;

  return (
    <section className="pricing-estimator" aria-labelledby="pricing-estimator-title">
      <div className="pricing-estimator-input">
        <h3 id="pricing-estimator-title">Estimasi biaya bulanan</h3>
        <p id="pricing-estimator-help">Hitung meja, kasir, atau area lain yang akan dipasangi NFC atau QR untuk feedback.</p>
        <div className="pricing-estimator-label">
          <label htmlFor="pricing-points">Jumlah titik akses aktif</label>
          <span aria-hidden="true">{points} titik</span>
        </div>
        <input
          id="pricing-points"
          type="range"
          min={1}
          max={maxPoints}
          value={points}
          aria-describedby="pricing-estimator-help"
          aria-valuetext={`${points} titik akses aktif`}
          onChange={(event) => setPoints(event.currentTarget.valueAsNumber)}
        />
        <div className="pricing-estimator-scale" aria-hidden="true"><span>1 titik</span><span>{maxPoints} titik</span></div>
      </div>
      <div className="pricing-estimator-result">
        <div role="status">
          <p>Paket {plan.name}</p>
          <p className="plan-price"><strong>{formatRupiah(plan.monthlyPrice)}</strong><span>/bulan</span></p>
          <p>Hingga {plan.accessPointLimit} titik akses aktif</p>
        </div>
        <Action href={planCheckoutHref(plan.id)} variant="outline" arrow>Tinjau paket {plan.name}</Action>
      </div>
    </section>
  );
}
