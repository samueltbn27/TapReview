import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { visitTypeDescription, visitTypeLabel } from "@/lib/format";
import { getPublicAccessPoint } from "@/services/access-point.service";

export default async function PublicFeedbackPreviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const resolved = /^[a-f0-9]{16,64}$/.test(token)
    ? getPublicAccessPoint(token)
    : null;

  if (!resolved) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="teal">{resolved.category}</Badge>
          <Badge tone={resolved.visitType === "dine_in" ? "teal" : "indigo"}>
            {visitTypeLabel(resolved.visitType)}
          </Badge>
        </div>

        <h1 className="mt-4 text-xl font-semibold text-slate-900">
          {resolved.businessName}
        </h1>
        <p className="text-sm text-slate-500">{resolved.label}</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {visitTypeDescription(resolved.visitType)}
        </p>

        <section className="mt-6">
          <h2 className="text-sm font-semibold text-slate-900">
            Aspek yang akan dinilai
          </h2>
          <ul className="mt-2 space-y-2">
            {resolved.aspects.map((aspect) => (
              <li
                key={aspect.code}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2"
              >
                <span className="text-sm text-slate-700">{aspect.label}</span>
                <span
                  aria-hidden="true"
                  className="text-sm tracking-widest text-slate-300"
                >
                  ★★★★★
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-6 rounded-lg border border-dashed border-teal-300 bg-teal-50/60 p-4">
          <p className="text-sm font-medium text-teal-900">
            Pratinjau resolve token — M05
          </p>
          <p className="mt-1 text-xs leading-relaxed text-teal-900/80">
            Halaman ini membuktikan token NFC/QR membuka bisnis dan tipe
            kunjungan yang tepat. Form rating, pemilihan menu, dan pengiriman
            feedback adalah tanggung jawab M01.
          </p>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
          Tidak ada nama, nomor telepon, atau akun yang diminta. Data yang
          dikirim nantinya hanya rating dan komentar opsional.
        </p>
      </div>
    </main>
  );
}
