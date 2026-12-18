import type { Analytics } from "@/lib/supabase/user-schema";
import { Panel } from "./panel";

const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

export function AnalyticsOverview({ analytics }: { analytics: Analytics }) {
  return <div className="grid gap-3 sm:grid-cols-2">
    <Panel><h2 className="text-sm font-medium text-slate-600">Jumlah umpan balik</h2>
      <p className="text-2xl font-bold">{number.format(analytics.count)}</p></Panel>
    <Panel><h2 className="text-sm font-medium text-slate-600">Rating rata-rata</h2>
      <p className="text-2xl font-bold">{analytics.average === null ? "—" : `${number.format(analytics.average)} / 5`}</p></Panel>
  </div>;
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
