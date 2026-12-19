import { z } from "zod";
import { requireAdmin } from "@/lib/auth/identity";
import { planName } from "@/lib/auth/merchant";
import { Panel } from "@/components/business/panel";

const monitoringRows = z.array(z.object({
  id: z.uuid(),
  name: z.string(),
  status: z.enum(["active", "suspended"]),
  planId: z.enum(["free", "pro", "business"]).nullable(),
  activePoints: z.number().int().nonnegative(),
  feedbackCount: z.number().int().nonnegative(),
}));

export default async function AdminPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.rpc("admin_overview");
  const result = monitoringRows.safeParse(data);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Pantauan admin</h1>
      {error || !result.success ? <p role="alert">Ringkasan bisnis belum dapat dimuat.</p> : result.data.length === 0 ? (
        <Panel><p>Belum ada bisnis.</p></Panel>
      ) : (
        <Panel>
          <div
            aria-label="Tabel pantauan bisnis"
            className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700"
            role="region"
            tabIndex={0}
          >
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Ringkasan bisnis TapReview</caption>
              <thead className="border-b border-slate-200 text-slate-700">
                <tr>{["Bisnis", "Status", "Paket", "Titik aktif", "Jumlah umpan balik"].map((column) => (
                  <th key={column} className="p-2 font-semibold" scope="col">{column}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {result.data.map((business) => <tr key={business.id}>
                  <th className="p-2 text-left font-medium" scope="row">{business.name}</th>
                  <td className="p-2">{business.status === "active" ? "Aktif" : "Ditangguhkan"}</td>
                  <td className="p-2">{planName(business.planId)}</td>
                  <td className="p-2">{business.activePoints}</td>
                  <td className="p-2">{business.feedbackCount}</td>
                </tr>)}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}
