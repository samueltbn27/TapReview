import { AnalyticsCards } from "@/components/business/analytics-cards";
import { getAnalytics } from "@/services/business-service";

export default async function AnalyticsPage() {
  const analytics = await getAnalytics("demo-business-001");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Analitik</h2>
        <p className="text-slate-500">Ringkasan performa aspek dan menu bisnis Anda.</p>
      </div>

      <AnalyticsCards analytics={analytics} />
    </div>
  );
}
