"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { QrDialog, type QrTarget } from "@/components/access-points/qr-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { formatDate, visitTypeLabel } from "@/lib/format";
import type {
  AccessPointView,
  BusinessStatus,
  PlanUsage,
  VisitType,
} from "@/types/domain";

export function AccessPointManager({
  businessId,
  businessName,
  initialPoints,
  initialUsage,
  appUrl,
  appUrlConfigured,
  businessStatus = "active",
}: {
  businessId: string;
  businessName: string;
  initialPoints: AccessPointView[];
  initialUsage: PlanUsage;
  appUrl: string;
  appUrlConfigured: boolean;
  businessStatus?: BusinessStatus;
}) {
  const router = useRouter();
  const [points, setPoints] = useState(initialPoints);
  const [usage, setUsage] = useState(initialUsage);

  const [createOpen, setCreateOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [visitType, setVisitType] = useState<VisitType>("dine_in");
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [labelError, setLabelError] = useState<string | null>(null);

  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [qrTarget, setQrTarget] = useState<QrTarget | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toggle, setToggle] = useState<{
    point: AccessPointView;
    next: boolean;
  } | null>(null);

  const atLimit = usage.remaining <= 0;
  const suspended = businessStatus !== "active";
  const progress = Math.min(
    100,
    Math.round((usage.active / Math.max(1, usage.limit)) * 100),
  );

  async function submitCreate() {
    setPending(true);
    setFormError(null);
    setLabelError(null);

    try {
      const response = await fetch(
        `/api/v1/businesses/${businessId}/access-points`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ label, visitType }),
        },
      );
      const payload = (await response.json()) as {
        data?: { point: AccessPointView; usage: PlanUsage };
        error?: {
          message?: string;
          fieldErrors?: Record<string, string>;
        };
      };

      if (!response.ok || !payload.data) {
        setLabelError(payload.error?.fieldErrors?.label ?? null);
        throw new Error(payload.error?.message ?? "Gagal membuat titik akses.");
      }

      setPoints((current) => [...current, payload.data!.point]);
      setUsage(payload.data.usage);
      setCreateOpen(false);
      setLabel("");
      setVisitType("dine_in");
      setNotice(
        `${payload.data.point.label} dibuat. QR dan NFC memakai tautan yang sama.`,
      );
      router.refresh();
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : "Terjadi kesalahan.",
      );
    } finally {
      setPending(false);
    }
  }

  async function applyToggle() {
    if (!toggle) {
      return;
    }

    setPending(true);
    setActionError(null);

    try {
      const response = await fetch(
        `/api/v1/businesses/${businessId}/access-points/${toggle.point.id}`,
        {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ active: toggle.next }),
        },
      );
      const payload = (await response.json()) as {
        data?: { point: AccessPointView; usage: PlanUsage };
        error?: { message?: string };
      };

      if (!response.ok || !payload.data) {
        throw new Error(payload.error?.message ?? "Gagal mengubah titik.");
      }

      setPoints((current) =>
        current.map((point) =>
          point.id === payload.data!.point.id ? payload.data!.point : point,
        ),
      );
      setUsage(payload.data.usage);
      setNotice(
        toggle.next
          ? `${toggle.point.label} diaktifkan.`
          : `${toggle.point.label} dinonaktifkan. Tautan lama ditolak.`,
      );
      setToggle(null);
      router.refresh();
    } catch (caught) {
      setActionError(
        caught instanceof Error ? caught.message : "Terjadi kesalahan.",
      );
    } finally {
      setPending(false);
    }
  }

  async function copyUrl(point: AccessPointView) {
    try {
      await navigator.clipboard.writeText(point.publicUrl);
      setCopiedId(point.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <>
      {suspended ? (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          Bisnis sedang ditangguhkan. Halaman publik menolak feedback dan titik
          akses baru tidak dapat dibuat sampai super admin mengaktifkan bisnis.
        </p>
      ) : null}

      {!appUrlConfigured ? (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-900">
          <strong>APP_URL belum diatur.</strong> QR akan menunjuk ke{" "}
          <code className="font-mono text-xs">{appUrl}</code> sehingga tidak
          bisa discan dari HP lain. Isi{" "}
          <code className="font-mono text-xs">APP_URL</code> di{" "}
          <code className="font-mono text-xs">.env.local</code> dengan alamat LAN
          atau HTTPS.
        </p>
      ) : null}

      {notice ? (
        <p
          role="status"
          className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          {notice}
        </p>
      ) : null}

      {actionError ? (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {actionError}
        </p>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Paket {usage.planName}
              </h2>
              <Badge tone={usage.planName === "Free" ? "slate" : "teal"}>
                {usage.active} / {usage.limit} titik aktif
              </Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {atLimit
                ? "Batas paket tercapai. Nonaktifkan titik lain atau naikkan paket untuk menambah."
                : `Sisa ${usage.remaining} titik akses pada paket ini.`}
            </p>
          </div>

          <Button
            onClick={() => {
              setFormError(null);
              setLabelError(null);
              setCreateOpen(true);
            }}
            disabled={atLimit || suspended}
            title={
              suspended
                ? "Bisnis ditangguhkan"
                : atLimit
                  ? "Batas titik akses paket tercapai"
                  : undefined
            }
          >
            Buat titik akses
          </Button>
        </div>

        <div
          className="mt-4 h-2 rounded-full bg-slate-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={usage.limit}
          aria-valuenow={usage.active}
          aria-label="Pemakaian titik akses"
        >
          <div
            className={`h-2 rounded-full ${
              atLimit ? "bg-amber-500" : "bg-teal-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </section>

      {points.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Belum ada titik akses"
            description="Buat titik pertama, misalnya “Meja 01” untuk dine-in atau “QR Struk” untuk takeaway. Setiap titik menghasilkan satu tautan untuk QR dan NFC."
            action={
              <Button
                onClick={() => setCreateOpen(true)}
                disabled={suspended}
              >
                Buat titik akses
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {points.map((point) => (
            <li
              key={point.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-slate-900">
                    {point.label}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {visitTypeLabel(point.visitType)} · dibuat{" "}
                    {formatDate(point.createdAt)}
                  </p>
                </div>
                <Badge tone={point.active ? "emerald" : "slate"}>
                  {point.active ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>

              <p
                className="mt-3 truncate rounded-md bg-slate-50 px-2 py-1.5 text-[11px] text-slate-500"
                title={point.publicUrl}
              >
                {point.publicUrl}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setQrTarget({
                      id: point.id,
                      label: point.label,
                      publicUrl: point.publicUrl,
                      businessName,
                    })
                  }
                >
                  QR
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyUrl(point)}
                >
                  {copiedId === point.id ? "Tersalin" : "Salin"}
                </Button>
                <Button
                  size="sm"
                  variant={point.active ? "ghost" : "secondary"}
                  onClick={() => {
                    setActionError(null);
                    setToggle({ point, next: !point.active });
                  }}
                >
                  {point.active ? "Nonaktifkan" : "Aktifkan"}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <details className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
        <summary className="cursor-pointer text-sm font-medium text-slate-800">
          Panduan menulis tag NFC
        </summary>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-600">
          <li>Buka QR titik akses, lalu salin tautan publiknya.</li>
          <li>
            Gunakan aplikasi NFC writer di Android, pilih tulis record URL/NDEF,
            tempelkan tag, lalu verifikasi hasil baca.
          </li>
          <li>
            Tempel tag pada akrilik atau permukaan non-logam. Untuk meja logam,
            gunakan tag on-metal.
          </li>
          <li>
            Jangan lock tag selama URL masih mungkin berubah. Nonaktifkan titik
            dari halaman ini bila tautan disalahgunakan.
          </li>
        </ol>
      </details>

      <Modal
        open={createOpen}
        onClose={() => {
          if (!pending) {
            setCreateOpen(false);
            setFormError(null);
            setLabelError(null);
          }
        }}
        title="Buat titik akses"
        description="Satu titik mewakili satu lokasi atau satu media takeaway. NFC dan QR memakai token yang sama."
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submitCreate();
          }}
          className="space-y-4"
        >
          {formError ? (
            <p
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
            >
              {formError}
            </p>
          ) : null}

          <div>
            <label
              htmlFor="point-label"
              className="block text-sm font-medium text-slate-700"
            >
              Label titik
            </label>
            <input
              id="point-label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              maxLength={40}
              required
              placeholder="Contoh: Meja 01"
              aria-describedby={
                labelError ? "point-label-error" : "point-label-help"
              }
              aria-invalid={labelError ? true : undefined}
              className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-teal-500"
            />
            {labelError ? (
              <p
                id="point-label-error"
                className="mt-1 text-xs text-rose-600"
              >
                {labelError}
              </p>
            ) : (
              <p id="point-label-help" className="mt-1 text-xs text-slate-400">
                Maksimal 40 karakter. Gunakan nama yang mudah dicocokkan dengan
                meja atau kemasan.
              </p>
            )}
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-slate-700">
              Tipe kunjungan
            </legend>
            <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
              {(
                [
                  {
                    value: "dine_in",
                    title: "Dine-in",
                    body: "Aspek kebersihan dan kenyamanan tempat ikut dinilai.",
                  },
                  {
                    value: "takeaway",
                    title: "Takeaway",
                    body: "Fokus produk, pelayanan, kemasan, dan harga.",
                  },
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  className={`cursor-pointer rounded-lg border p-3 transition focus-within:ring-2 focus-within:ring-teal-500 ${
                    visitType === option.value
                      ? "border-teal-500 bg-teal-50/60"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="visitType"
                    value={option.value}
                    checked={visitType === option.value}
                    onChange={() => setVisitType(option.value)}
                    className="sr-only"
                  />
                  <span className="block text-sm font-medium text-slate-900">
                    {option.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {option.body}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              variant="secondary"
              disabled={pending}
              onClick={() => setCreateOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Menyimpan…" : "Buat titik"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={toggle !== null}
        onClose={() => {
          if (!pending) {
            setToggle(null);
            setActionError(null);
          }
        }}
        title={
          toggle?.next
            ? `Aktifkan ${toggle.point.label}?`
            : `Nonaktifkan ${toggle?.point.label ?? "titik"}?`
        }
        description={
          toggle?.next
            ? "Titik akan menerima feedback lagi bila batas paket mencukupi."
            : "Tautan QR dan NFC lama langsung ditolak. Histori feedback tetap tersimpan dan titik dapat diaktifkan kembali."
        }
      >
        {actionError ? (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {actionError}
          </p>
        ) : null}

        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            disabled={pending}
            onClick={() => {
              setToggle(null);
              setActionError(null);
            }}
          >
            Batal
          </Button>
          <Button
            variant={toggle?.next ? "primary" : "danger"}
            disabled={pending}
            onClick={applyToggle}
          >
            {pending
              ? "Menyimpan…"
              : toggle?.next
                ? "Aktifkan"
                : "Nonaktifkan"}
          </Button>
        </div>
      </Modal>

      <QrDialog
        target={qrTarget}
        open={qrTarget !== null}
        onClose={() => setQrTarget(null)}
      />
    </>
  );
}
