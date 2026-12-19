import { PlanFeatures } from "@/components/subscription/plan-features";
import { planDescriptions, type Plan } from "@/config/plans";
import { formatRupiah } from "@/data/marketing";

export function SubscriptionSummary({ plan }: { plan: Plan }) {
  return <aside aria-label={`Ringkasan paket ${plan.name}`} className="space-y-4 rounded-2xl bg-teal-950 p-5 text-white sm:p-7">
    <h2 className="text-lg font-semibold">Paket {plan.name}</h2>
    <p className="text-2xl font-bold">{formatRupiah(plan.monthlyPrice)} <span className="text-sm font-normal">/bulan</span></p>
    <p className="text-sm text-teal-100">{planDescriptions[plan.id]}</p>
    <PlanFeatures plan={plan} className="space-y-2 text-sm [&_li]:flex [&_li]:items-start [&_li]:gap-2 [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-teal-200" />
  </aside>;
}
