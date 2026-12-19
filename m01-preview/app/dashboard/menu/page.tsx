import { addMenu, saveMenu } from "../actions";
import { inputClass } from "@/components/business/auth-form";
import { MutationNotice, Panel } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { requireOwnedBusiness } from "@/lib/auth/identity";

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ pesan?: string }> }) {
  const [{ pesan }, { business, supabase }] = await Promise.all([searchParams, requireOwnedBusiness()]);
  const { data, error } = await supabase.from("menus").select("id,name,category,active")
    .eq("business_id", business.id).order("name");

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Menu bisnis</h1>
      <Panel>
        <h2 className="font-semibold">Menu baru</h2>
        <MutationNotice value={pesan} />
        <form action={addMenu} className="max-w-md space-y-3">
          <label className="block space-y-1 text-sm font-medium">
            <span>Nama menu</span>
            <input className={inputClass} name="name" maxLength={100} required />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Kategori</span>
            <input className={inputClass} name="category" maxLength={80} />
          </label>
          <Button type="submit">Tambah menu</Button>
        </form>
      </Panel>
      <Panel>
        <h2 className="font-semibold">Daftar menu</h2>
        {error ? <MutationNotice value="gagal" /> : data.length === 0 ? (
          <p className="text-sm text-slate-700">Belum ada menu.</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {data.map((menu) => <li key={menu.id} className="py-2">
              <p className="break-words font-medium">{menu.name}</p>
              <p className="text-sm text-slate-600">{menu.category ?? "Tanpa kategori"} · {menu.active ? "Aktif" : "Diarsipkan"}</p>
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer font-medium text-teal-800">Ubah menu</summary>
                <form action={saveMenu} className="mt-2 grid max-w-md gap-2">
                  <input type="hidden" name="menuId" value={menu.id} />
                  <label>Nama menu<input className={inputClass} name="name" defaultValue={menu.name} required maxLength={100} /></label>
                  <label>Kategori<input className={inputClass} name="category" defaultValue={menu.category ?? ""} maxLength={80} /></label>
                  <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={menu.active} /> Tampilkan pada formulir</label>
                  <Button type="submit" variant="outline" className="w-fit">Simpan menu</Button>
                </form>
              </details>
            </li>)}
          </ul>
        )}
      </Panel>
    </div>
  );
}
