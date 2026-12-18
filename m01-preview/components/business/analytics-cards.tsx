import type { Analytics } from "@/lib/supabase/user-schema";
import { Panel } from "./panel";
import { Button } from "@/components/ui/button";

const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

export function AnalyticsOverview({ analytics }: { analytics: Analytics }) {
  return <><div className="grid gap-3 sm:grid-cols-2">
    <Panel><h2 className="text-sm font-medium text-slate-600">Jumlah umpan balik</h2>
      <p className="text-2xl font-bold">{number.format(analytics.count)}</p></Panel>
    <Panel><h2 className="text-sm font-medium text-slate-600">Rating rata-rata</h2>
      <p className="text-2xl font-bold">{analytics.average === null ? "—" : `${number.format(analytics.average)} / 5`}</p></Panel>
  </div>
  {analytics.count === 0 && <p role="status" className="text-sm text-slate-600">Belum ada umpan balik pada periode ini.</p>}
  </>;
}

export function AnalyticsPeriodFilter({ period }: { period?: string }) {
  return <form className="flex flex-wrap items-center gap-3">
    <label className="text-sm">Periode <select name="periode" defaultValue={period ?? "semua"} className="min-h-11 rounded-lg border border-slate-300 bg-white p-2">
      <option value="semua">Semua waktu</option><option value="7">7 hari terakhir</option><option value="30">30 hari terakhir</option>
    </select></label>
    <Button type="submit" variant="outline">Terapkan</Button>
  </form>;
}

export function RatingBreakdown({ title, ratings }: { title: string; ratings: Analytics["aspects"] }) {
  return <Panel>
    <h2 className="font-semibold">{title}</h2>
    {ratings.length ? <ul className="space-y-4">{ratings.map(({ id, label, average, count }) =>
      <li key={id}>
        <p className="mb-1 flex flex-wrap justify-between gap-2 text-sm">
          <span className="font-medium">{label}</span>
          <span>{average === null ? "Belum dinilai" : `${number.format(average)} / 5 · ${number.format(count)} penilaian`}</span>
        </p>
        {average !== null && <div aria-hidden="true" className="h-2 rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-teal-700" style={{ width: `${average * 20}%` }} />
        </div>}
      </li>)}</ul> : <p className="text-sm text-slate-600">Belum ada data pada periode ini.</p>}
  </Panel>;
}
