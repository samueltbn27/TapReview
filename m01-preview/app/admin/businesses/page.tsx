import { Button } from "@/components/ui/button";
import { MutationNotice, Panel } from "@/components/business/panel";
import { adminBusinesses } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/identity";
import { planName } from "@/lib/auth/merchant";
import { changeBusinessStatus } from "../actions";

export default async function AdminBusinessesPage({ searchParams }: { searchParams: Promise<{ pesan?: string }> }) {
  const [{ pesan }, { supabase }] = await Promise.all([searchParams, requireAdmin()]);
  const { data, error } = await adminBusinesses(supabase);

  return <div className="space-y-4">
    <h1 className="text-2xl font-bold">Bisnis terdaftar</h1>
    <MutationNotice value={pesan} />
    {error ? <p role="alert">Bisnis belum dapat dimuat.</p> : data.length ? <ul className="grid gap-3">
      {data.map((business) => <li key={business.id}><Panel>
        <h2 className="font-semibold">{business.name}</h2>
        <p className="text-sm text-slate-600">{planName(business.planId)} · {business.activePoints} titik aktif · {business.status === "active" ? "Aktif" : "Ditangguhkan"}</p>
        <details className="text-sm">
          <summary className="cursor-pointer text-teal-800">Ubah status bisnis</summary>
          <form action={changeBusinessStatus} className="mt-2 space-y-2">
            <input type="hidden" name="businessId" value={business.id} />
            <input type="hidden" name="status" value={business.status === "active" ? "suspended" : "active"} />
            <label className="flex gap-2"><input name="confirm" type="checkbox" required />
              {business.status === "active" ? "Saya mengonfirmasi penangguhan bisnis." : "Saya mengonfirmasi pengaktifan bisnis."}</label>
            <Button type="submit" variant="outline">{business.status === "active" ? "Tangguhkan bisnis" : "Aktifkan bisnis"}</Button>
          </form>
        </details>
      </Panel></li>)}
    </ul> : <Panel><p>Belum ada bisnis.</p></Panel>}
  </div>;
}
