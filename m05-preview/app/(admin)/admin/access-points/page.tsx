import { AdminAccessPointsTable } from "@/components/admin/admin-access-points-table";
import { PageHeader } from "@/components/ui/page-header";
import { listAdminAccessPoints } from "@/services/admin.service";

export default function AdminAccessPointsPage() {
  const rows = listAdminAccessPoints();

  return (
    <>
      <PageHeader
        title="Seluruh titik akses"
        description="Monitoring lintas bisnis. Nonaktifkan titik bila tautan disalahgunakan; perubahan langsung berlaku pada halaman publik tanpa menghapus histori."
      />
      <AdminAccessPointsTable rows={rows} />

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-500">
        <p>
          <strong className="text-slate-700">Aturan hitung:</strong> satu titik
          akses memiliki satu token. NFC dan QR yang menuju token yang sama
          dihitung satu titik, sesuai BR-09.
        </p>
      </div>
    </>
  );
}
