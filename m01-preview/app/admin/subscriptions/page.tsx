import { Panel } from "@/components/business/panel";
import { formatRupiah } from "@/data/marketing";
import { adminSubscriptions } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/identity";
import { planName } from "@/lib/auth/merchant";

const statuses: Record<string, string> = {
  active: "Aktif", inactive: "Nonaktif", expired: "Kedaluwarsa",
  success: "Berhasil", pending: "Menunggu", failed: "Gagal", cancelled: "Batal",
};

export default async function AdminSubscriptionsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await adminSubscriptions(supabase);
  const name = (id: string) => data?.businesses.find((business) => business.id === id)?.name ?? "—";
  return <div className="space-y-4">
    <h1 className="text-2xl font-bold">Pantauan langganan</h1>
    {!data ? <p role="alert">Langganan belum dapat dimuat.</p> : <>
      <Panel><h2 className="font-semibold">Langganan bisnis</h2>
        {data.subscriptions.length ? <ul className="divide-y divide-slate-200">{data.subscriptions.map((row) => <li key={row.id} className="py-2 text-sm">
          <strong>{name(row.businessId)}</strong> · {planName(row.planId)} · {statuses[row.status]}
        </li>)}</ul> : <p>Belum ada langganan.</p>}
      </Panel>
      <Panel><h2 className="font-semibold">Transaksi simulasi</h2>
        {data.transactions.length ? <ul className="divide-y divide-slate-200">{data.transactions.map((row) => <li key={row.id} className="py-2 text-sm">
          <strong>{name(row.businessId)}</strong> · {planName(row.planId)} · {formatRupiah(row.amount)} · {statuses[row.status]}
        </li>)}</ul> : <p>Belum ada transaksi simulasi.</p>}
      </Panel>
    </>}
  </div>;
}
