import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { DashboardAnalytics } from "@/types/business";

interface AnalyticsCardsProps {
  analytics: DashboardAnalytics;
}

export function AnalyticsCards({ analytics }: AnalyticsCardsProps) {
  return (
    <>
      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Ulasan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.overview.total_feedback}</div>
            <p className="text-xs text-slate-500 mt-1">Semua waktu</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rata-rata Rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics.overview.average_overall_rating
                ? analytics.overview.average_overall_rating.toFixed(1)
                : "—"}
            </div>
            <p className="text-xs text-slate-500 mt-1">Dari 5.0</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ulasan Hari Ini</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.overview.feedback_today}</div>
            <p className="text-xs text-slate-500 mt-1">
              {analytics.overview.average_today
                ? `Avg ${analytics.overview.average_today.toFixed(1)}/5.0`
                : "Belum ada"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-teal-600">Aktif</div>
            <p className="text-xs text-slate-500 mt-1">Bisnis berjalan normal</p>
          </CardContent>
        </Card>
      </div>

      {/* Aspect Ratings */}
      <Card>
        <CardHeader>
          <CardTitle>Rating per Aspek</CardTitle>
          <CardDescription>Rata-rata rating untuk setiap aspek pelayanan</CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.aspect_ratings.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">Belum ada data aspek</p>
          ) : (
            <div className="space-y-4">
              {analytics.aspect_ratings.map((aspect) => (
                <div key={aspect.aspect_label}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700">{aspect.aspect_label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {aspect.average_rating.toFixed(1)}
                      </span>
                      <span className="text-xs text-slate-500">({aspect.total_ratings} ulasan)</span>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-600 rounded-full transition-all"
                      style={{ width: `${(aspect.average_rating / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Menu Ratings */}
      <Card>
        <CardHeader>
          <CardTitle>Rating per Menu</CardTitle>
          <CardDescription>
            Rata-rata rating untuk menu yang telah dinilai pelanggan
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.menu_ratings.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">
              Belum ada menu yang dinilai pelanggan
            </p>
          ) : (
            <div className="space-y-4">
              {analytics.menu_ratings.map((menu) => (
                <div key={menu.menu_name}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700">{menu.menu_name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {menu.average_rating.toFixed(1)}
                      </span>
                      <span className="text-xs text-slate-500">({menu.total_ratings} ulasan)</span>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-600 rounded-full transition-all"
                      style={{ width: `${(menu.average_rating / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
