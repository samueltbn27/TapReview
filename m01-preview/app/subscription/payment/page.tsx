import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { SubscriptionSummary } from "@/components/subscription/subscription-summary";
import { inputClass } from "@/components/business/auth-form";
import { Panel } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/data/marketing";
import { requireOwnedBusiness } from "@/lib/auth/identity";
import { readPlanCatalog } from "@/lib/subscription/catalog";
import { simulationEnabled } from "@/lib/subscription/simulation";
import { runSimulation } from "../actions";

export default async function PaymentPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan: selected } = await searchParams;
  if (selected !== "pro" && selected !== "business") redirect("/#harga");
  if (!simulationEnabled()) redirect(`/subscription/checkout?plan=${selected}`);
  const [{ business }, plans] = await Promise.all([requireOwnedBusiness(), readPlanCatalog()]);
  const plan = plans?.find(({ id }) => id === selected);
  if (!plan) redirect("/#harga");

  return <div className="grid items-start gap-5 md:grid-cols-2">
  <SubscriptionSummary plan={plan} />
  <Panel>
    <h1 className="text-2xl font-bold">Simulasi pembayaran</h1>
    <p>{business.name} · {plan.name} · {formatRupiah(plan.monthlyPrice)} per bulan</p>
    <p className="rounded-lg bg-teal-50 p-3 text-sm text-teal-950">Simulasi ini tidak memindahkan uang atau meminta data pembayaran.</p>
    <form action={runSimulation} className="max-w-md space-y-3">
      <input name="planId" type="hidden" value={plan.id} />
      <input name="reference" type="hidden" value={randomUUID()} />
      <label className="block text-sm">Metode simulasi<select name="method" className={inputClass}>
        <option value="qris_demo">QRIS simulasi</option><option value="va_demo">Virtual account simulasi</option><option value="ewallet_demo">Dompet digital simulasi</option>
      </select></label>
      <label className="block text-sm">Hasil simulasi<select name="outcome" className={inputClass}>
        <option value="success">Berhasil</option><option value="pending">Menunggu</option><option value="failed">Gagal</option><option value="cancelled">Batal</option>
      </select></label>
      <Button type="submit">Jalankan simulasi</Button>
    </form>
  </Panel>
  </div>;
}
