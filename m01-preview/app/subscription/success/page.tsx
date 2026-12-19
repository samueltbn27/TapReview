import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { inputClass } from "@/components/business/auth-form";
import { MutationNotice, Panel } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { planName } from "@/lib/auth/merchant";
import { requireOwnedBusiness } from "@/lib/auth/identity";
import { formatRupiah } from "@/data/marketing";
import { subscriptionStatus, subscriptionTime } from "@/lib/subscription/display";
import { simulationEnabled } from "@/lib/subscription/simulation";
import { settleSimulation } from "../actions";

export default async function SimulationReceipt({ searchParams }: { searchParams: Promise<{ referensi?: string; pesan?: string }> }) {
  const [{ referensi, pesan }, { business, supabase }] = await Promise.all([searchParams, requireOwnedBusiness()]);
  const reference = z.uuid().safeParse(referensi);
  if (!reference.success) notFound();
  const { data, error } = await supabase.from("subscription_transactions")
    .select("reference,plan_id,status,amount,created_at").eq("business_id", business.id)
    .eq("reference", reference.data).maybeSingle();
  if (error) return <Panel><p role="alert">Hasil simulasi belum dapat dimuat.</p></Panel>;
  if (!data) notFound();

  return <Panel>
    {data.status === "success" && <CircleCheck className="size-7 text-teal-700" aria-hidden="true" />}
    <h1 className="text-2xl font-bold">Hasil simulasi</h1>
    <MutationNotice value={pesan} />
    <p className="font-semibold">{subscriptionStatus(data.status)} · {planName(data.plan_id)}</p>
    <p>Jumlah simulasi {formatRupiah(data.amount)}</p>
    <time dateTime={data.created_at} className="block text-sm text-slate-600">{subscriptionTime(data.created_at)}</time>
    <p className="break-all text-sm text-slate-600">Referensi {data.reference}</p>
    {data.status === "pending" && simulationEnabled() && <form action={settleSimulation} className="max-w-md space-y-3">
      <input type="hidden" name="reference" value={data.reference} />
      <label className="block text-sm">Hasil akhir simulasi<select name="outcome" className={inputClass}>
        <option value="success">Berhasil</option><option value="failed">Gagal</option><option value="cancelled">Batal</option>
      </select></label>
      <Button type="submit">Selesaikan simulasi</Button>
    </form>}
    <Button asChild variant="outline"><Link href="/dashboard/subscription">Lihat paket aktif</Link></Button>
  </Panel>;
}
