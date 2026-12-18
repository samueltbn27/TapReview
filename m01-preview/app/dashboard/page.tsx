import Link from "next/link";
import { AnalyticsOverview, AnalyticsPeriodFilter } from "@/components/business/analytics-cards";
import { completeOnboarding } from "./actions";
import { inputClass } from "@/components/business/auth-form";
import { MutationNotice, Panel } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { getOwnedBusiness } from "@/lib/auth/identity";
import { periodStart } from "@/lib/auth/module-input";
import { onboardingSuggestion, planName, readEntitlement } from "@/lib/auth/merchant";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ pesan?: string; akses?: string; periode?: string }> }) {
  const [{ pesan, akses, periode }, owner] = await Promise.all([searchParams, getOwnedBusiness()]);
  if (!owner.business) {
    return (
      <Panel>
        <h1 className="text-2xl font-bold">Siapkan bisnis Anda</h1>
        <p className="text-sm text-slate-700">Buat profil bisnis untuk mengaktifkan paket Free.</p>
        <MutationNotice value={pesan} />
        <form className="max-w-md space-y-3" action={completeOnboarding}>
          <label className="block space-y-1 text-sm font-medium">
            <span>Nama bisnis</span>
            <input className={inputClass} name="businessName" minLength={2} maxLength={100}
              defaultValue={onboardingSuggestion(owner.user.user_metadata)} required />
          </label>
          <Button type="submit">Siapkan bisnis</Button>
        </form>
      </Panel>
    );
  }

  const { data: analytics } = await owner.supabase.rpc("business_analytics", {
    p_business_id: owner.business.id, p_from: periodStart(periode),
  });
  const entitlement = await readEntitlement(owner.supabase, owner.business.id);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Dashboard bisnis</h1>
      {akses === "ditolak" && <p role="alert" className="text-sm text-red-800">Anda tidak memiliki akses ke halaman tersebut.</p>}
      <Panel>
        <h2 className="font-semibold">{owner.business.name}</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-sm text-slate-600">Paket aktif</dt><dd className="text-lg font-semibold">{planName(entitlement.planId)}</dd></div>
          <div><dt className="text-sm text-slate-600">Titik akses aktif</dt><dd className="text-lg font-semibold">{entitlement.activePoints} dari {entitlement.limit}</dd></div>
        </dl>
      </Panel>
      <AnalyticsPeriodFilter period={periode} />
      {analytics ? <AnalyticsOverview analytics={analytics} /> : <p role="alert">Ringkasan umpan balik belum dapat dimuat.</p>}
      <div className="flex flex-wrap gap-3">
        <Button asChild><Link href="/dashboard/menu">Kelola menu</Link></Button>
        <Button asChild variant="outline"><Link href="/dashboard/access-points">Kelola titik akses</Link></Button>
      </div>
    </div>
  );
}
