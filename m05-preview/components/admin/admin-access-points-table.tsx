"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { QrDialog, type QrTarget } from "@/components/access-points/qr-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { visitTypeLabel } from "@/lib/format";
import type { AdminAccessPointRow } from "@/types/domain";

export function AdminAccessPointsTable({
  rows,
}: {
  rows: AdminAccessPointRow[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [business, setBusiness] = useState("all");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [qrTarget, setQrTarget] = useState<QrTarget | null>(null);
  const [toggle, setToggle] = useState<{
    row: AdminAccessPointRow;
    next: boolean;
  } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const businesses = useMemo(
    () => Array.from(new Set(rows.map((row) => row.businessName))).sort(),
    [rows],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesText =
        needle.length === 0 ||
        row.label.toLowerCase().includes(needle) ||
        row.businessName.toLowerCase().includes(needle) ||
        row.publicToken.includes(needle);
      const matchesBusiness =
        business === "all" || row.businessName === business;
      const matchesStatus =
        status === "all" || (status === "active" ? row.active : !row.active);

      return matchesText && matchesBusiness && matchesStatus;
    });
  }, [rows, query, business, status]);

  async function applyToggle() {
    if (!toggle) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/v1/admin/access-points/${toggle.row.id}`,
        {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ active: toggle.next }),
        },
      );
      const payload = (await response.json()) as {
        error?: { message?: string };
      };

      if (!response.ok) {
        throw new Error(payload.error?.message ?? "Gagal mengubah titik.");
      }

      setNotice(
        toggle.next
          ? `${toggle.row.label} diaktifkan.`
          : `${toggle.row.label} dinonaktifkan. Tautan lama langsung ditolak.`,
      );
      setToggle(null);
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Terjadi kesalahan.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {notice ? (
        <p
          role="status"
          className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          {notice}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1">
            <label htmlFor="point-search" className="sr-only">
              Cari titik akses
            </label>
            <input
              id="point-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari label, bisnis, atau token…"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 lg:max-w-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="point-business"
                className="text-xs font-medium text-slate-500"
              >
                Bisnis
              </label>
              <select
                id="point-business"
                value={business}
                onChange={(event) => setBusiness(event.target.value)}
                className="h-10 max-w-[180px] rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
              >
                <option value="all">Semua</option>
                {businesses.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="point-status"
                className="text-xs font-medium text-slate-500"
              >
                Status
              </label>
              <select
                id="point-status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as "all" | "active" | "inactive")
                }
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
              >
                <option value="all">Semua</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Titik akses
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Bisnis
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Tipe
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Token
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{row.label}</p>
                    <p className="text-xs text-slate-400">{row.id}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.businessName}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={row.visitType === "dine_in" ? "teal" : "indigo"}
                    >
                      {visitTypeLabel(row.visitType)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={row.active ? "emerald" : "slate"}>
                      {row.active ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
                      {row.publicToken.slice(0, 8)}…
                    </code>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setQrTarget({
                            id: row.id,
                            label: row.label,
                            publicUrl: row.publicUrl,
                            businessName: row.businessName,
                          })
                        }
                      >
                        QR
                      </Button>
                      <Button
                        size="sm"
                        variant={row.active ? "ghost" : "primary"}
                        onClick={() => {
                          setError(null);
                          setToggle({ row, next: !row.active });
                        }}
                      >
                        {row.active ? "Nonaktifkan" : "Aktifkan"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center">
                    <p className="text-sm font-medium text-slate-700">
                      Tidak ada titik akses yang cocok
                    </p>
                    <p className="text-xs text-slate-500">
                      Ubah kata kunci atau filter.
                    </p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={toggle !== null}
        onClose={() => {
          if (!pending) {
            setToggle(null);
            setError(null);
          }
        }}
        title={
          toggle?.next
            ? `Aktifkan ${toggle.row.label}?`
            : `Nonaktifkan ${toggle?.row.label ?? "titik akses"}?`
        }
        description={
          toggle?.next
            ? "Titik akan menerima feedback kembali bila bisnis berstatus aktif dan limit paket mencukupi."
            : "Tautan QR/NFC lama akan langsung ditolak. Histori feedback tetap tersimpan."
        }
      >
        {error ? (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {error}
          </p>
        ) : null}

        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            disabled={pending}
            onClick={() => {
              setToggle(null);
              setError(null);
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
