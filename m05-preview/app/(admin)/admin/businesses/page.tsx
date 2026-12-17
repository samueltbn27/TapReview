import { BusinessesTable } from "@/components/admin/businesses-table";
import { PageHeader } from "@/components/ui/page-header";
import { listBusinessRows } from "@/services/admin.service";

export default function AdminBusinessesPage() {
  const rows = listBusinessRows();

  return (
    <>
      <PageHeader
        title="Manajemen bisnis"
        description="Cari bisnis, periksa status dan pemakaian titik akses, lalu tangguhkan atau aktifkan kembali. Setiap perubahan status dicatat pada audit log."
      />
      <BusinessesTable rows={rows} />
    </>
  );
}
