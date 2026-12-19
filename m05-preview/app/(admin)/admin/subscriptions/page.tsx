import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { formatDate, formatRupiah } from "@/lib/format";
import {
  getAdminOverview,
  listSubscriptionRows,
  listTransactionRows,
} from "@/services/admin.service";
import type { PaymentStatus, SubscriptionStatus } from "@/types/domain";

const subscriptionTone: Record<
  SubscriptionStatus,
  "emerald" | "amber" | "rose" | "slate"
> = {
  active: "emerald",
  expired: "amber",
  inactive: "slate",
  cancelled: "rose",
};

const paymentTone: Record<
  PaymentStatus,
  "emerald" | "amber" | "rose" | "slate"
> = {
  success: "emerald",
  pending: "amber",
  failed: "rose",
  cancelled: "slate",
};

export default function AdminSubscriptionsPage() {
  const overview = getAdminOverview();
  const subscriptions = listSubscriptionRows();
  const transactions = listTransactionRows();

  return (
    <>
      <PageHeader
        title="Langganan dan tagihan simulasi"
        description="Registry paket berasal dari M04. Tidak ada payment gateway, penagihan otomatis, atau uang sungguhan pada demo ini."
      />

      <section className="grid gap-4 sm:grid-cols-3">
        {overview.plans.map(({ plan, businesses }) => (
          <article
            key={plan.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                {plan.name}
              </h2>
              <Badge tone={plan.id === "free" ? "slate" : "teal"}>
                {businesses} bisnis
              </Badge>
            </div>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {plan.monthlyPrice === 0
                ? "Rp0"
                : `${formatRupiah(plan.monthlyPrice)}/bln`}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Maks. {plan.accessPointLimit} titik akses aktif
            </p>
            <ul className="mt-3 space-y-1 text-xs text-slate-500">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-1.5">
                  <span aria-hidden="true" className="text-teal-600">
                    •
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Langganan per bisnis
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Bisnis
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Paket
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Aktif sejak
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Berakhir
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subscriptions.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {row.businessName}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{row.planName}</td>
                  <td className="px-4 py-3">
                    <Badge tone={subscriptionTone[row.status]}>
                      {row.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {formatDate(row.activatedAt)}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {row.expiresAt ? formatDate(row.expiresAt) : "Tanpa batas"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Transaksi simulasi
          </h2>
          <Badge tone="amber">SIMULASI</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Referensi
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Bisnis
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Paket
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Nominal
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Metode
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Tanggal
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
                      {row.reference}
                    </code>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.businessName}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{row.planName}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {formatRupiah(row.amount)}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{row.method}</td>
                  <td className="px-4 py-3">
                    <Badge tone={paymentTone[row.status as PaymentStatus]}>
                      {row.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {formatDate(row.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="mt-4 text-xs leading-relaxed text-slate-400">
        Pendapatan pada ringkasan dihitung dari transaksi demo berstatus
        success. Angka ini tidak boleh dipakai sebagai klaim penerimaan nyata.
      </p>
    </>
  );
}
