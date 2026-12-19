import { Button } from "@/components/ui/button";
import { MutationNotice, Panel } from "@/components/business/panel";
import { adminBusinesses, adminPoints } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/identity";
import { disablePoint } from "../actions";

export default async function AdminAccessPointsPage({ searchParams }: { searchParams: Promise<{ pesan?: string }> }) {
  const [{ pesan }, { supabase }] = await Promise.all([searchParams, requireAdmin()]);
  const [points, businesses] = await Promise.all([adminPoints(supabase), adminBusinesses(supabase)]);
  return <div className="space-y-4">
    <h1 className="text-2xl font-bold">Pantauan titik akses</h1>
    <MutationNotice value={pesan} />
    {points.error || businesses.error ? <p role="alert">Titik akses belum dapat dimuat.</p> :
      points.data.length ? <ul className="grid gap-3">{points.data.map((point) => <li key={point.id}><Panel>
        <h2 className="font-semibold">{point.label}</h2>
        <p className="text-sm text-slate-600">
          {businesses.data.find(({ id }) => id === point.business_id)?.name ?? "—"} · {point.visit_type === "dine_in" ? "Makan di tempat" : "Bawa pulang"} · {point.active ? "Aktif" : "Nonaktif"}
        </p>
        {point.active && <details className="text-sm">
          <summary className="cursor-pointer text-teal-800">Nonaktifkan titik</summary>
          <form action={disablePoint} className="mt-2 space-y-2">
            <input type="hidden" name="pointId" value={point.id} />
            <label className="flex gap-2"><input name="confirm" type="checkbox" required /> Saya mengonfirmasi penonaktifan titik.</label>
            <Button type="submit" variant="outline">Konfirmasi penonaktifan</Button>
          </form>
        </details>}
      </Panel></li>)}</ul> : <Panel><p>Belum ada titik akses.</p></Panel>}
  </div>;
}
