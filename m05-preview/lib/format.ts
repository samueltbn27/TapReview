import type { VisitType } from "@/types/domain";

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeZone: "Asia/Jakarta",
});

export function formatRupiah(value: number): string {
  return rupiahFormatter.format(value);
}

export function formatDate(iso: string | null): string {
  if (!iso) {
    return "—";
  }

  return dateFormatter.format(new Date(iso));
}

export function visitTypeLabel(visitType: VisitType): string {
  return visitType === "dine_in" ? "Dine-in" : "Takeaway";
}

export function visitTypeDescription(visitType: VisitType): string {
  return visitType === "dine_in"
    ? "Pelanggan menilai setelah menikmati hidangan di meja."
    : "Pelanggan menilai produk dan kemasan setelah takeaway.";
}

export function formatRating(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "—";
  }

  return value.toFixed(1);
}
