import type { ReactNode } from "react";

export function Panel({ children }: { children: ReactNode }) {
  return <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 md:p-5">{children}</section>;
}

export function MutationNotice({ value }: { value?: string }) {
  if (value === "sukses") return <p role="status" className="text-sm font-medium text-teal-800">Perubahan tersimpan.</p>;
  if (value === "batas") return <p role="alert" className="text-sm text-red-800">Batas titik akses aktif untuk paket Anda sudah tercapai.</p>;
  if (value === "batas-paket") return <p role="alert" className="text-sm text-red-800">Nonaktifkan titik akses yang melebihi batas paket tujuan, lalu coba lagi.</p>;
  if (value === "masukan") return <p role="alert" className="text-sm text-red-800">Periksa kembali isian formulir.</p>;
  if (value === "gagal") return <p role="alert" className="text-sm text-red-800">Perubahan belum tersimpan. Coba lagi nanti.</p>;
  return null;
}
