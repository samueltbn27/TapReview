import { z } from "zod";
import { Panel } from "@/components/business/panel";
import { inputClass } from "@/components/business/auth-form";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/data/marketing";
import { adminSubscriptions } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/identity";
import { planName } from "@/lib/auth/merchant";
import { subscriptionStatus, subscriptionTime } from "@/lib/subscription/display";

export default async function AdminSubscriptionsPage({ searchParams }: {
  searchParams: Promise<{ bisnis?: string }>;
}) {
  const [{ supabase }, { bisnis }] = await Promise.all([requireAdmin(), searchParams]);
  const business = z.uuid().safeParse(bisnis);
  const { data } = await adminSubscriptions(supabase, business.data);
  const name = (id: string) => data?.businesses.find((business) => business.id === id)?.name ?? "—";
  return <div className="space-y-4">
    <h1 className="text-2xl font-bold">Pantauan langganan</h1>
    {!data ? <p role="alert">Langganan belum dapat dimuat.</p> : <>
      <form className="flex flex-wrap items-end gap-3">
        <label className="text-sm">Bisnis <select name="bisnis" defaultValue={business.data ?? ""} className={inputClass}>
          <option value="">Semua bisnis</option>
          {data.businesses.toSorted((a, b) => a.name.localeCompare(b.name, "id")).map(({ id, name }) =>
            <option key={id} value={id}>{name}</option>)}
        </select></label>
        <Button type="submit" variant="outline">Terapkan filter</Button>
      </form>
      <Panel><h2 className="font-semibold">Langganan bisnis</h2>
        {data.subscriptions.length ? <ul className="divide-y divide-slate-200">{data.subscriptions.map((row) => <li key={row.id} className="py-2 text-sm">
          <strong>{name(row.businessId)}</strong> · {planName(row.planId)} · {subscriptionStatus(row.status)}
          {row.expiresAt && <> · Berlaku sampai <time dateTime={row.expiresAt}>{subscriptionTime(row.expiresAt)}</time></>}
        </li>)}</ul> : <p>Belum ada langganan.</p>}
      </Panel>
      <Panel><h2 className="font-semibold">Transaksi simulasi</h2>
        {data.transactions.length ? <ul className="divide-y divide-slate-200">{data.transactions.map((row) => <li key={row.id} className="py-2 text-sm">
          <strong>{name(row.businessId)}</strong> · {planName(row.planId)} · {formatRupiah(row.amount)} · {subscriptionStatus(row.status)}
        </li>)}</ul> : <p>Belum ada transaksi simulasi.</p>}
      </Panel>
    </>}
  </div>;
}
