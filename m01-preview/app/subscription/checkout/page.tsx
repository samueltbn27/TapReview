import Link from "next/link";
import { redirect } from "next/navigation";
import { Panel, MutationNotice } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { PlanFeatures } from "@/components/subscription/plan-features";
import { formatRupiah } from "@/data/marketing";
import { getIdentity, requireOwnedBusiness } from "@/lib/auth/identity";
import { readPlanCatalog } from "@/lib/subscription/catalog";
import { simulationEnabled } from "@/lib/subscription/simulation";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string; pesan?: string }> }) {
  const { plan: selected, pesan } = await searchParams;
  if (selected === "free") redirect("/register");
  const plan = (await readPlanCatalog())?.find(({ id }) => id === selected);
  if (!plan) return <Panel><h1 className="text-2xl font-bold">Pilih paket</h1>
    <Link className="underline" href="/#harga">Lihat katalog paket</Link></Panel>;
  const identity = await getIdentity();
  if (!identity) redirect(`/login?plan=${plan.id}`);
  const { business } = await requireOwnedBusiness();
  return <div className="space-y-4">
    <h1 className="text-2xl font-bold">Konfirmasi paket {plan.name}</h1>
    <Panel>
      <MutationNotice value={pesan} />
      <p className="text-sm text-slate-600">{business.name} · Periode bulanan</p>
      <p className="text-2xl font-bold">{formatRupiah(plan.monthlyPrice)} <span className="text-sm font-normal">/bulan</span></p>
      <PlanFeatures plan={plan} className="space-y-1 text-sm [&_li]:flex [&_li]:items-center [&_li]:gap-2 [&_svg]:size-4 [&_svg]:text-teal-700" />
      {simulationEnabled() ? <Button asChild><Link href={`/subscription/payment?plan=${plan.id}`}>Lanjutkan simulasi</Link></Button>
        : <p role="status" className="text-sm">Simulasi pembayaran belum diaktifkan di lingkungan ini.</p>}
    </Panel>
  </div>;
}
