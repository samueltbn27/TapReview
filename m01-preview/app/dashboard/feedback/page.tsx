import Link from "next/link";
import { changeFeedbackStatus } from "../actions";
import { inputClass } from "@/components/business/auth-form";
import { MutationNotice, Panel } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { requireOwnedBusiness } from "@/lib/auth/identity";

const feedbackStates = [
  { value: "new", label: "Baru" },
  { value: "reviewed", label: "Sudah dibaca" },
  { value: "resolved", label: "Selesai" },
];

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

const pageSize = 25;

export default async function FeedbackPage({ searchParams }: { searchParams: Promise<{ pesan?: string; halaman?: string; tipe?: string; status?: string }> }) {
  const [{ pesan, halaman, tipe, status }, { business, supabase }] = await Promise.all([searchParams, requireOwnedBusiness()]);
  const requested = Number(halaman);
  const page = Number.isInteger(requested) && requested > 0 && requested <= 1000 ? requested : 1;
  const offset = (page - 1) * pageSize;
  let query = supabase
    .from("feedbacks")
    .select("id,access_point_id,overall_rating,comment,visit_type,status,created_at", { count: "exact" })
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })
    .order("id")
    .range(offset, offset + pageSize - 1);
  if (tipe === "dine_in" || tipe === "takeaway") query = query.eq("visit_type", tipe);
  if (status === "new" || status === "reviewed" || status === "resolved") query = query.eq("status", status);
  const { data, error, count } = await query;
  const ids = data?.map(({ id }) => id) ?? [];
  const points = [...new Set(data?.map(({ access_point_id }) => access_point_id))];
  const [aspects, menus, locations] = ids.length ? await Promise.all([
    supabase.from("feedback_aspect_ratings").select("feedback_id,aspect_label_snapshot,rating").eq("business_id", business.id).in("feedback_id", ids),
    supabase.from("feedback_menu_ratings").select("feedback_id,menu_name_snapshot,rating").eq("business_id", business.id).in("feedback_id", ids),
    supabase.from("access_points").select("id,label").eq("business_id", business.id).in("id", points),
  ]) : [null, null, null];
  const pageLink = (next: number) => `/dashboard/feedback?${new URLSearchParams({
    halaman: String(next), ...(tipe ? { tipe } : {}), ...(status ? { status } : {}),
  })}`;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Umpan balik pelanggan</h1>
      <MutationNotice value={pesan} />
      <form className="flex flex-wrap items-end gap-2">
        <label className="text-sm">Tipe kunjungan<select name="tipe" defaultValue={tipe ?? ""} className={inputClass}>
          <option value="">Semua tipe</option><option value="dine_in">Makan di tempat</option><option value="takeaway">Bawa pulang</option>
        </select></label>
        <label className="text-sm">Status<select name="status" defaultValue={status ?? ""} className={inputClass}>
          <option value="">Semua status</option>{feedbackStates.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <Button type="submit" variant="outline">Terapkan filter</Button>
      </form>
      {error ? <p role="alert">Umpan balik belum dapat dimuat.</p> : data.length === 0 ? (
        <Panel><p>Belum ada umpan balik pada halaman ini.</p></Panel>
      ) : (
        <ul aria-label="Daftar umpan balik" className="grid gap-3">
          {data.map((feedback) => (
            <li key={feedback.id}>
              <Panel>
                <div className="flex flex-wrap items-center gap-x-3">
                  <p className="font-semibold">Rating {feedback.overall_rating} dari 5</p>
                  <p className="text-sm text-slate-600">{feedback.visit_type === "dine_in" ? "Makan di tempat" : "Bawa pulang"}</p>
                </div>
                {feedback.comment && <p className="whitespace-pre-wrap break-words text-sm text-slate-700">{feedback.comment}</p>}
                <p className="text-sm text-slate-600">
                  <time dateTime={feedback.created_at}>{dateFormat.format(new Date(feedback.created_at))} WIB</time>
                </p>
                <p className="text-sm text-slate-600">Titik akses {locations?.data?.find(({ id }) => id === feedback.access_point_id)?.label ?? "—"}</p>
                <details className="text-sm">
                  <summary className="cursor-pointer font-medium text-teal-800">Lihat detail rating</summary>
                  {aspects?.error || menus?.error ? <p>Detail belum dapat dimuat.</p> : <ul className="mt-2 space-y-1">
                    {aspects?.data?.filter((row) => row.feedback_id === feedback.id).map((row, index) =>
                      <li key={`aspek-${index}`}>{row.aspect_label_snapshot} · {row.rating}/5</li>)}
                    {menus?.data?.filter((row) => row.feedback_id === feedback.id).map((row, index) =>
                      <li key={`menu-${index}`}>{row.menu_name_snapshot} · {row.rating}/5</li>)}
                  </ul>}
                </details>
                <p className="break-all text-xs text-slate-600">ID umpan balik {feedback.id}</p>
                <form action={changeFeedbackStatus} className="flex flex-wrap items-end gap-2">
                  <input type="hidden" name="feedbackId" value={feedback.id} />
                  <label className="space-y-1 text-sm font-medium">
                    <span>Status tindak lanjut</span>
                    <select name="status" className={inputClass} defaultValue={feedback.status}>
                      {feedbackStates.map(({ value, label }) => <option value={value} key={value}>{label}</option>)}
                    </select>
                  </label>
                  <Button type="submit" variant="outline">Simpan status</Button>
                </form>
              </Panel>
            </li>
          ))}
        </ul>
      )}
      {(page > 1 || (count ?? 0) > offset + pageSize) && <nav className="flex flex-wrap gap-3" aria-label="Halaman umpan balik">
        {page > 1 && <Button asChild variant="outline"><Link href={pageLink(page - 1)}>Sebelumnya</Link></Button>}
        {(count ?? 0) > offset + pageSize && <Button asChild variant="outline"><Link href={pageLink(page + 1)}>Berikutnya</Link></Button>}
      </nav>}
    </div>
  );
}
