import Link from "next/link";
import { AnalyticsOverview, AnalyticsPeriodFilter, RatingBreakdown } from "@/components/business/analytics-cards";
import { Panel } from "@/components/business/panel";
import { requireOwnedBusiness } from "@/lib/auth/identity";
import { periodStart } from "@/lib/auth/module-input";

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ periode?: string }> }) {
  const [{ periode }, { business, supabase }] = await Promise.all([searchParams, requireOwnedBusiness()]);
  const { data, error } = await supabase.rpc("business_analytics", { p_business_id: business.id, p_from: periodStart(periode) });

  return <div className="space-y-4">
    <h1 className="text-2xl font-bold">Analitik bisnis</h1>
    <AnalyticsPeriodFilter period={periode} />
    {error ? <p role="alert">Analitik belum dapat dimuat.</p> : <>
      <AnalyticsOverview analytics={data} />
      {data.detailed ? <>
        <RatingBreakdown title="Rating per aspek" ratings={data.aspects} />
        <RatingBreakdown title="Rating per menu" ratings={data.menus} />
      </> : <Panel><p className="text-sm">Analitik aspek dan menu tersedia di paket Pro dan Business.</p>
        <Link className="text-sm font-semibold text-teal-800 underline" href="/dashboard/subscription">Lihat langganan</Link></Panel>}
      {data.advanced && <>
        <RatingBreakdown title="Rating per tipe kunjungan" ratings={data.byVisit} />
        <RatingBreakdown title="Rating per titik akses" ratings={data.byAccessPoint} />
      </>}
    </>}
  </div>;
}
