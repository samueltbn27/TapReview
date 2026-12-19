import { getStoredPaymentMethod, monthlyPeriod, virtualAccountBanks } from "@/config/subscription";
import { formatRupiah } from "@/data/marketing";
import type { PreviewPayment } from "@/lib/subscription-preview";

export function PaymentDetails({ payment, planName }: { payment: PreviewPayment; planName: string }) {
  return (
    <dl className="subscription-details">
      <div><dt>Paket</dt><dd>{planName}</dd></div>
      <div><dt>Periode langganan</dt><dd>{monthlyPeriod}</dd></div>
      <div><dt>Metode pembayaran</dt><dd>{getStoredPaymentMethod(payment.method).label}</dd></div>
      {payment.method === "bank" && payment.bank && <div><dt>Bank</dt><dd>{virtualAccountBanks[payment.bank].label}</dd></div>}
      <div><dt>Total simulasi</dt><dd>{formatRupiah(payment.amount)}</dd></div>
      <div><dt>Referensi</dt><dd className="subscription-reference">{payment.reference}</dd></div>
    </dl>
  );
}
