import { saveProfile } from "../actions";
import { inputClass } from "@/components/business/auth-form";
import { MutationNotice, Panel } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { requireOwnedBusiness } from "@/lib/auth/identity";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ pesan?: string }> }) {
  const [{ pesan }, { business, supabase }] = await Promise.all([searchParams, requireOwnedBusiness()]);
  const { data, error } = await supabase.from("businesses")
    .select("name,category,logo_url,google_review_url").eq("id", business.id).single();

  return <div className="space-y-4">
    <h1 className="text-2xl font-bold">Profil bisnis</h1>
    <Panel>
      <MutationNotice value={error ? "gagal" : pesan} />
      {data && <form action={saveProfile} className="max-w-xl space-y-4">
        {([
          ["name", "Nama bisnis", "text", data.name, 120],
          ["category", "Kategori", "text", data.category, 80],
          ["logoUrl", "URL logo", "url", data.logo_url, 2048],
          ["googleReviewUrl", "URL Google Review", "url", data.google_review_url, 2048],
        ] as const).map(([name, label, type, value, maxLength]) => <label key={name} className="block space-y-1 text-sm font-medium">
          <span>{label}</span><input className={inputClass} name={name} type={type} defaultValue={value ?? ""}
            maxLength={maxLength} required={name === "name"} />
        </label>)}
        <p className="text-sm text-slate-600">Gunakan tautan HTTPS. Tautan Google Review bersifat opsional untuk semua rating.</p>
        <Button type="submit">Simpan profil</Button>
      </form>}
    </Panel>
  </div>;
}
