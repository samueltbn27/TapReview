import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { formatDate, formatRating, formatRupiah } from "@/lib/format";
import { getAdminOverview } from "@/services/admin.service";

const actionLabels: Record<string, string> = {
  "business.suspended": "Bisnis ditangguhkan",
  "business.activated": "Bisnis diaktifkan",
  "access_point.created": "Titik akses dibuat",
  "access_point.updated": "Titik akses diperbarui",
  "access_point.activated": "Titik akses diaktifkan",
  "access_point.deactivated": "Titik akses dinonaktifkan",
  "access_point.activated_by_admin": "Titik diaktifkan admin",
  "access_point.deactivated_by_admin": "Titik dinonaktifkan admin",
};

export default function AdminOverviewPage() {
  const overview = getAdminOverview();

  return (
    <>
      <PageHeader
        title="Ringkasan platform"
        description="Pantau bisnis, titik akses, dan langganan simulasi. Seluruh angka berasal dari data demo, bukan transaksi nyata."
        actions={
          <>
            <Link
              href="/admin/businesses"
              className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
            >
              Kelola bisnis
            </Link>
            <Link
              href="/admin/access-points"
              className="inline-flex h-9 items-center rounded-lg bg-teal-600 px-3 text-sm font-medium text-white shadow-sm hover:bg-teal-700"
            >
              Titik akses
            </Link>
          </>
        }
      />

      <section aria-label="Metrik utama" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Bisnis terdaftar"
          value={overview.businesses.total}
          hint={`${overview.businesses.active} aktif · ${overview.businesses.suspended} ditangguhkan`}
          tone={overview.businesses.suspended > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Titik akses"
          value={`${overview.accessPoints.active}/${overview.accessPoints.total}`}
          hint="Aktif dibanding total titik tercatat"
        />
        <StatCard
          label="Feedback terkumpul"
          value={overview.feedback.total}
          hint={`Rata-rata ${formatRating(overview.feedback.averageRating)} dari data seed`}
        />
        <StatCard
          label="Pendapatan simulasi"
          value={formatRupiah(overview.simulatedRevenue)}
          hint="Transaksi demo sukses, bukan penerimaan nyata"
        />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Distribusi paket
              </h2>
              <p className="text-xs text-slate-500">
                Jumlah langganan aktif per paket.
              </p>
            </div>
            <Badge tone="amber">SIMULASI</Badge>
          </div>

          <ul className="mt-4 space-y-3">
            {overview.plans.map(({ plan, businesses }) => {
              const max = Math.max(
                1,
                ...overview.plans.map((item) => item.businesses),
              );
              const width = Math.round((businesses / max) * 100);

              return (
                <li key={plan.id}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      {plan.name}
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        limit {plan.accessPointLimit} titik
                      </span>
                    </span>
                    <span className="text-slate-600">{businesses} bisnis</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-teal-500"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="mt-4 text-xs text-slate-400">
            Harga dan entitlement mengikuti registry paket M04. M05 hanya
            menampilkan dan menegakkan batas titik akses.
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Audit terbaru
            </h2>
            <Link
              href="/admin/businesses"
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              Lihat bisnis
            </Link>
          </div>

          {overview.recentAudits.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Belum ada audit.</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {overview.recentAudits.map((log) => (
                <li key={log.id} className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800">
                      {actionLabels[log.action] ?? log.action}
                    </p>
                    <p className="text-xs text-slate-500">
                      {log.actorRole === "super_admin"
                        ? "Super admin"
                        : "Pemilik bisnis"}{" "}
                      · {formatDate(log.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-xl border border-amber-200 bg-amber-50/60 p-5">
        <h2 className="text-sm font-semibold text-amber-900">
          Catatan demo
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-amber-900/80">
          Data disimpan di memori proses. Restart server mengembalikan seed.
          Penggantian ke Supabase cukup dilakukan pada layer service tanpa
          mengubah halaman admin.
        </p>
      </section>
    </>
  );
}
