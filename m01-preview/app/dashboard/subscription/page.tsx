import Link from "next/link";
import { Panel, MutationNotice } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { requireOwnedBusiness } from "@/lib/auth/identity";
import { planName, readEntitlement } from "@/lib/auth/merchant";
import { readPlanCatalog } from "@/lib/subscription/catalog";
import { subscriptionStatus, subscriptionTime } from "@/lib/subscription/display";
import { formatRupiah } from "@/data/marketing";

export default async function SubscriptionPage({ searchParams }: { searchParams: Promise<{ pesan?: string }> }) {
  const [{ business, supabase }, { pesan }, catalog] = await Promise.all([requireOwnedBusiness(), searchParams, readPlanCatalog()]);
  const entitlement = await readEntitlement(supabase, business.id);
  const { data: history, error } = await supabase.from("subscription_transactions")
    .select("id,reference,plan_id,status,amount,created_at").eq("business_id", business.id).order("created_at", { ascending: false }).order("id").limit(10);
  const plan = catalog?.find(({ id }) => id === entitlement.planId);

  return <div className="space-y-4">
    <h1 className="text-2xl font-bold">Langganan bisnis</h1>
    <Panel>
      <MutationNotice value={pesan} />
      <h2 className="text-lg font-semibold">Paket aktif {planName(entitlement.planId)}</h2>
      <p>{entitlement.activePoints} dari {entitlement.limit} titik aktif</p>
      {plan && <p>{formatRupiah(plan.monthlyPrice)} per bulan</p>}
      {entitlement.expiresAt && <p className="text-sm text-slate-600">
        Berlaku sampai <time dateTime={entitlement.expiresAt}>{subscriptionTime(entitlement.expiresAt)}</time>
      </p>}
      <Button asChild variant="outline"><Link href="/#harga">Lihat semua paket</Link></Button>
    </Panel>
    <Panel>
      <h2 className="font-semibold">Riwayat simulasi</h2>
      {error ? <p role="alert">Riwayat belum dapat dimuat.</p> : history.length ? <ul className="space-y-2">
        {history.map((row) => <li key={row.id} className="flex flex-wrap justify-between gap-x-3 text-sm">
          <Link className="font-medium text-teal-800 underline" href={`/subscription/success?referensi=${row.reference}`}>
            {planName(row.plan_id)} · {formatRupiah(row.amount)} · {subscriptionStatus(row.status)}
          </Link>
          <time className="text-slate-600" dateTime={row.created_at}>{subscriptionTime(row.created_at)}</time>
        </li>)}
      </ul> : <p className="text-sm text-slate-600">Belum ada simulasi pembayaran.</p>}
    </Panel>
  </div>;
}
