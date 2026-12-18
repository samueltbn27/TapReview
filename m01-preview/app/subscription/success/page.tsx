import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Panel } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { planName } from "@/lib/auth/merchant";
import { requireOwnedBusiness } from "@/lib/auth/identity";
import { formatRupiah } from "@/data/marketing";

const statusLabels: Record<string, string> = { success: "Berhasil", pending: "Menunggu", failed: "Gagal", cancelled: "Batal" };

export default async function SimulationReceipt({ searchParams }: { searchParams: Promise<{ referensi?: string }> }) {
  const [{ referensi }, { business, supabase }] = await Promise.all([searchParams, requireOwnedBusiness()]);
  if (!z.uuid().safeParse(referensi).success) notFound();
  const { data, error } = await supabase.from("subscription_transactions")
    .select("reference,plan_id,status,amount").eq("business_id", business.id).eq("reference", referensi!).maybeSingle();
  if (error) return <Panel><p role="alert">Hasil simulasi belum dapat dimuat.</p></Panel>;
  if (!data) notFound();

  return <Panel>
    <h1 className="text-2xl font-bold">Hasil simulasi</h1>
    <p className="font-semibold">{statusLabels[data.status] ?? data.status} · {planName(data.plan_id)}</p>
    <p>Jumlah simulasi {formatRupiah(data.amount)}</p>
    <p className="break-all text-sm text-slate-600">Referensi {data.reference}</p>
    <Button asChild><Link href="/dashboard/subscription">Lihat paket aktif</Link></Button>
  </Panel>;
}
