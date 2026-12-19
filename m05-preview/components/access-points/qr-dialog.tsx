"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export interface QrTarget {
  id: string;
  label: string;
  publicUrl: string;
  businessName?: string;
}

export function QrDialog({
  target,
  open,
  onClose,
}: {
  target: QrTarget | null;
  open: boolean;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!target) {
    return null;
  }

  const isLocal =
    target.publicUrl.includes("localhost") ||
    target.publicUrl.includes("127.0.0.1");
  const qrSrc = `/api/v1/access-points/${target.id}/qr?format=svg`;

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(target!.publicUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`QR — ${target.label}`}
      description="NFC dan QR memakai URL yang sama. Satu titik akses dihitung satu, bukan dua."
      className="max-w-xl"
    >
      <div className="print-area space-y-5">
        <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-white p-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrSrc}
            alt={`QR Code untuk ${target.label}`}
            width={220}
            height={220}
            className="h-56 w-56"
          />
          <div className="text-center">
            <p className="text-sm font-semibold text-slate-900">
              {target.businessName ?? "TapReview"}
            </p>
            <p className="text-sm text-slate-600">{target.label}</p>
            <p className="mt-1 break-all text-[11px] text-slate-400">
              {target.publicUrl}
            </p>
          </div>
        </div>

        {isLocal ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
            URL masih menunjuk ke localhost, sehingga tidak bisa discan dari HP
            lain. Atur <code className="font-mono">APP_URL</code> ke alamat LAN
            atau HTTPS sebelum mencetak QR.
          </p>
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <a
          href={`/api/v1/access-points/${target.id}/qr?format=svg&download=1`}
          className="inline-flex h-9 items-center rounded-lg bg-teal-600 px-3 text-sm font-medium text-white shadow-sm hover:bg-teal-700"
        >
          Unduh SVG
        </a>
        <a
          href={`/api/v1/access-points/${target.id}/qr?format=png&download=1`}
          className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
        >
          Unduh PNG
        </a>
        <Button variant="secondary" size="sm" onClick={copyUrl}>
          {copied ? "Tersalin" : "Salin tautan"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => window.print()}>
          Cetak QR
        </Button>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-400">
        Untuk NFC: tulis URL di atas sebagai record NDEF dengan aplikasi NFC
        writer, verifikasi hasil baca, lalu jangan lock tag selama URL masih
        mungkin berubah.
      </p>
    </Modal>
  );
}
