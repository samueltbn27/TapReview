import Link from "next/link";
import { redirect } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { getDemoState } from "@/lib/mock/store";
import { getDemoSession } from "@/lib/session";
import { listAccessPoints } from "@/services/access-point.service";

export default async function BusinessDashboardPage() {
  const session = await getDemoSession();

  if (!session || session.kind !== "owner") {
    redirect("/demo-login");
  }

  const business = getDemoState().businesses.find(
    (item) => item.id === session.businessId,
  );
  const { points, usage } = listAccessPoints(session.businessId);
  const activePoints = points.filter((point) => point.active).length;

  return (
    <>
      <PageHeader
        title={`Halo, ${business?.ownerName ?? "Pemilik"}`}
        description="Ringkasan singkat status bisnis dan titik akses. Dashboard analitik lengkap akan diisi modul M02."
        actions={
          <Link
            href="/dashboard/access-points"
            className="inline-flex h-9 items-center rounded-lg bg-teal-600 px-3 text-sm font-medium text-white shadow-sm hover:bg-teal-700"
          >
            Kelola titik akses
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Paket aktif"
          value={usage.planName}
          hint={`Maksimum ${usage.limit} titik akses`}
        />
        <StatCard
          label="Titik aktif"
          value={`${activePoints}/${usage.limit}`}
          hint="Termasuk NFC dan QR dengan token yang sama"
        />
        <StatCard
          label="Status bisnis"
          value={business?.status === "active" ? "Aktif" : "Ditangguhkan"}
          hint={
            business?.status === "active"
              ? "Menerima feedback publik"
              : "Halaman publik menolak feedback"
          }
          tone={business?.status === "active" ? "default" : "warning"}
        />
        <StatCard
          label="Visit type"
          value="2"
          hint="Dine-in dan takeaway tersedia"
        />
      </div>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Titik akses terbaru
            </h2>
            <p className="text-xs text-slate-500">
              Setiap titik dapat dicetak sebagai QR dan ditulis ke tag NFC.
            </p>
          </div>
          <Badge tone="amber">MODE DEMO</Badge>
        </div>

        {points.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            Belum ada titik akses. Buat satu titik untuk mulai mengumpulkan
            feedback.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {points.map((point) => (
              <li
                key={point.id}
                className="rounded-lg border border-slate-200 px-4 py-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900">
                    {point.label}
                  </p>
                  <Badge tone={point.active ? "emerald" : "slate"}>
                    {point.active ? "Aktif" : "Nonaktif"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {point.visitType === "dine_in" ? "Dine-in" : "Takeaway"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-4 text-xs leading-relaxed text-slate-400">
        Halaman ini adalah placeholder navigasi. Layout dan analitik final
        dimiliki M02; halaman titik akses di sebelah kiri adalah kontribusi M05.
      </p>
    </>
  );
}
