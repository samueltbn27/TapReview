import { getAvailablePlan } from "@/config/plans";

export const monthlyPeriod = "1 bulan";

export const paymentMethods = {
  qris: { label: "QRIS", description: "Pembayaran lewat aplikasi yang mendukung QRIS." },
  wallet: { label: "E-Wallet", description: "Pembayaran dari saldo dompet digital." },
  bank: { label: "Virtual Account", description: "Pembayaran lewat transfer bank." },
  card: { label: "Kartu debit/kredit", description: "Pembayaran dengan kartu debit atau kredit." },
} as const;

export type PaymentMethod = keyof typeof paymentMethods;

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === "string" && Object.hasOwn(paymentMethods, value);
}

export function getPaidPlan(value: unknown) {
  const plan = getAvailablePlan(value);
  return plan && plan.id !== "free" && plan.monthlyPrice > 0 ? plan : undefined;
}
