import { addAccessPoint } from "../actions";
import { inputClass } from "@/components/business/auth-form";
import { MutationNotice, Panel } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { requireOwnedBusiness } from "@/lib/auth/identity";
import { planName, pointUrl, readEntitlement } from "@/lib/auth/merchant";

export default async function AccessPointsPage({ searchParams }: { searchParams: Promise<{ pesan?: string }> }) {
  const [{ pesan }, { business, supabase }] = await Promise.all([searchParams, requireOwnedBusiness()]);
  const entitlement = await readEntitlement(supabase, business.id);
  const { data, error } = await supabase.from("access_points").select("id,label,visit_type,public_token,active")
    .eq("business_id", business.id).order("created_at").order("id");

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Titik akses</h1>
      <Panel>
        <h2 className="font-semibold">Titik akses baru</h2>
        <p className="text-sm text-slate-700">{planName(entitlement.planId)} · {entitlement.activePoints} dari {entitlement.limit} titik aktif</p>
        <MutationNotice value={pesan} />
        <form action={addAccessPoint} className="max-w-md space-y-3">
          <label className="block space-y-1 text-sm font-medium">
            <span>Label titik akses</span>
            <input className={inputClass} name="label" maxLength={80} required />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Tipe kunjungan</span>
            <select className={inputClass} name="visitType">
              <option value="dine_in">Makan di tempat</option>
              <option value="takeaway">Bawa pulang</option>
            </select>
          </label>
          <Button type="submit">Buat titik akses</Button>
        </form>
      </Panel>
      <Panel>
        <h2 className="font-semibold">Daftar titik</h2>
        {error ? <MutationNotice value="gagal" /> : data.length === 0 ? (
          <p className="text-sm text-slate-700">Belum ada titik akses.</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {data.map((point) => <li key={point.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="break-words font-medium">{point.label}</p>
                <p className="text-sm text-slate-600">{point.visit_type === "dine_in" ? "Makan di tempat" : "Bawa pulang"} · {point.active ? "Aktif" : "Nonaktif"}</p>
              </div>
              {point.active && business.status === "active" && (
                <a className="text-sm font-semibold text-teal-800 underline" href={pointUrl(point.public_token)}>Buka formulir {point.label}</a>
              )}
            </li>)}
          </ul>
        )}
      </Panel>
    </div>
  );
}
