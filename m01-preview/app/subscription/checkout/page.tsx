import Link from "next/link";
import { redirect } from "next/navigation";
import { Panel, MutationNotice } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { PlanFeatures } from "@/components/subscription/plan-features";
import { formatRupiah } from "@/data/marketing";
import { planName, readEntitlement } from "@/lib/auth/merchant";
import { switchToFree } from "../actions";
import { getIdentity, requireOwnedBusiness } from "@/lib/auth/identity";
import { readPlanCatalog } from "@/lib/subscription/catalog";
import { simulationEnabled } from "@/lib/subscription/simulation";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string; pesan?: string }> }) {
  const { plan: selected, pesan } = await searchParams;
  const plan = (await readPlanCatalog())?.find(({ id }) => id === selected);
  if (!plan) return <Panel><h1 className="text-2xl font-bold">Pilih paket</h1>
    <Link className="underline" href="/#harga">Lihat katalog paket</Link></Panel>;
  const identity = await getIdentity();
  if (!identity) redirect(plan.id === "free" ? "/register" : `/login?plan=${plan.id}`);
  const { business, supabase } = await requireOwnedBusiness();
  const entitlement = await readEntitlement(supabase, business.id);
  return <div className="space-y-4">
    <h1 className="text-2xl font-bold">Konfirmasi paket {plan.name}</h1>
    <Panel>
      <MutationNotice value={pesan} />
      <p className="text-sm text-slate-600">{business.name} · Paket aktif {planName(entitlement.planId)}</p>
      <p className="text-2xl font-bold">{formatRupiah(plan.monthlyPrice)} <span className="text-sm font-normal">/bulan</span></p>
      <PlanFeatures plan={plan} className="space-y-1 text-sm [&_li]:flex [&_li]:items-center [&_li]:gap-2 [&_svg]:size-4 [&_svg]:text-teal-700" />
      {entitlement.activePoints > plan.accessPointLimit && <p className="text-sm text-amber-900">
        Paket {plan.name} menampung {plan.accessPointLimit} titik aktif. Saat ini bisnis memiliki {entitlement.activePoints} titik aktif.{" "}
        <Link className="font-semibold underline" href="/dashboard/access-points">Kelola titik akses</Link>
      </p>}
      {plan.id === "free" ? (
        entitlement.planId === "free" ? <p role="status" className="text-sm">Paket Free sudah aktif.</p> :
          <form action={switchToFree} className="space-y-3">
            <p className="text-sm">Perpindahan ke Free berlaku langsung tanpa pembayaran. Histori umpan balik tetap tersedia.</p>
            <Button type="submit">Beralih ke Free</Button>
          </form>
      ) : simulationEnabled() ? <Button asChild><Link href={`/subscription/payment?plan=${plan.id}`}>Lanjutkan simulasi</Link></Button>
        : <p role="status" className="text-sm">Simulasi pembayaran belum diaktifkan di lingkungan ini.</p>}
    </Panel>
  </div>;
}
