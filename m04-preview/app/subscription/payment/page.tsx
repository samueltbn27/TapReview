import { redirect } from "next/navigation";
import { Action } from "@/components/landing/action";
import { PaymentDetails } from "@/components/subscription/payment-details";
import { PreviewPanel } from "@/components/subscription/preview-panel";
import { Button } from "@/components/ui/button";
import { planCheckoutHref, pricingHref } from "@/config/site";
import { getStoredPaymentMethod } from "@/config/subscription";
import { getPreviewPayment } from "@/lib/subscription-preview";
import { finishPreviewPayment } from "../actions";

export const metadata = { title: "Konfirmasi pembayaran" };

export default async function PaymentConfirmation({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const result = await getPreviewPayment(ref);
  if (!result) redirect(pricingHref);
  const { payment, plan } = result;
  if (payment.status === "succeeded") redirect(`/subscription/success?ref=${payment.reference}`);

  const pending = payment.status === "pending";
  const title = pending ? "Konfirmasi pembayaran" : payment.status === "failed" ? "Simulasi pembayaran gagal" : "Simulasi pembayaran dibatalkan";

  return (
    <PreviewPanel title={title} intro={pending
      ? `${getStoredPaymentMethod(payment.method).description} Pilih hasil untuk menguji alur simulasi.`
      : "Kamu bisa mencoba lagi dengan paket yang sama."}>
      <PaymentDetails payment={payment} planName={plan.name} />
      {pending ? (
        <form className="subscription-actions" action={finishPreviewPayment.bind(null, payment.reference, "succeeded")}>
          <Button type="submit">Konfirmasi simulasi</Button>
          <Button type="submit" variant="outline" formAction={finishPreviewPayment.bind(null, payment.reference, "failed")}>Simulasikan gagal</Button>
          <Button type="submit" variant="ghost" formAction={finishPreviewPayment.bind(null, payment.reference, "cancelled")}>Batalkan</Button>
        </form>
      ) : (
        <Action href={planCheckoutHref(plan.id)} arrow>Coba lagi</Action>
      )}
    </PreviewPanel>
  );
}
