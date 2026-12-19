import { getAvailablePlan } from "@/config/plans";

export const monthlyPeriod = "1 bulan";

export const paymentMethods = {
  qris: { label: "QRIS", description: "Pembayaran lewat aplikasi yang mendukung QRIS." },
  bank: { label: "Virtual Account", description: "Pembayaran lewat transfer bank." },
  card: { label: "Kartu Debit/Kredit", description: "Pembayaran dengan kartu debit atau kredit." },
} as const;

export type PaymentMethod = keyof typeof paymentMethods;
export type StoredPaymentMethod = PaymentMethod | "wallet";

export const virtualAccountBanks = {
  bca: { label: "Bank BCA", logo: "/payment/banks/bca.svg" },
  mandiri: { label: "Bank Mandiri", logo: "/payment/banks/mandiri.png" },
  bni: { label: "Bank BNI", logo: "/payment/banks/bni.png" },
  bri: { label: "Bank BRI", logo: "/payment/banks/bri.png" },
} as const;

export type VirtualAccountBank = keyof typeof virtualAccountBanks;

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === "string" && Object.hasOwn(paymentMethods, value);
}

export function isVirtualAccountBank(value: unknown): value is VirtualAccountBank {
  return typeof value === "string" && Object.hasOwn(virtualAccountBanks, value);
}

export function getStoredPaymentMethod(method: StoredPaymentMethod) {
  // Preview transactions created before the checkout update can still be completed.
  return method === "wallet"
    ? { label: "E-Wallet", description: "Pembayaran dari saldo dompet digital." }
    : paymentMethods[method];
}

export function getPaidPlan(value: unknown) {
  const plan = getAvailablePlan(value);
  return plan && plan.id !== "free" && plan.monthlyPrice > 0 ? plan : undefined;
}
