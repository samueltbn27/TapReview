import { Check, Info } from "lucide-react";
import { planFeatures, type Plan } from "@/config/plans";

export function PlanFeatures({ plan, className }: { plan: Plan; className?: string }) {
  return (
    <ul className={className}>
      <li><Check aria-hidden="true" /> Maksimal {plan.accessPointLimit} titik akses aktif</li>
      {planFeatures.filter(({ id }) => plan.entitlements[id]).map(({ id, label }) => (
        <li key={id}><Check aria-hidden="true" /> {label}</li>
      ))}
      {plan.multiBranch === "planned" && <li><Info aria-hidden="true" /> Multi-cabang direncanakan</li>}
    </ul>
  );
}
