"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { formatDate, formatRating } from "@/lib/format";
import type { BusinessRow, BusinessStatus } from "@/types/domain";

const planTone = {
  free: "slate",
  pro: "teal",
  business: "indigo",
} as const;

export function BusinessesTable({ rows }: { rows: BusinessRow[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | BusinessStatus>("all");
  const [target, setTarget] = useState<{
    row: BusinessRow;
    next: BusinessStatus;
  } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesStatus = status === "all" || row.status === status;
      const matchesQuery =
        needle.length === 0 ||
        row.name.toLowerCase().includes(needle) ||
        row.ownerName.toLowerCase().includes(needle);

      return matchesStatus && matchesQuery;
    });
  }, [rows, query, status]);

  async function applyStatus() {
    if (!target) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/v1/admin/businesses/${target.row.id}`,
        {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ status: target.next }),
        },
      );
      const payload = (await response.json()) as {
        error?: { message?: string };
      };

      if (!response.ok) {
        throw new Error(payload.error?.message ?? "Gagal mengubah status.");
      }

      setNotice(
        target.next === "suspended"
          ? `${target.row.name} ditangguhkan. Halaman publik langsung menolak feedback.`
          : `${target.row.name} diaktifkan kembali.`,
      );
      setTarget(null);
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
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <label htmlFor="business-search" className="sr-only">
              Cari bisnis
            </label>
            <input
              id="business-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama bisnis atau pemilik…"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 sm:max-w-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="business-status"
              className="text-xs font-medium text-slate-500"
            >
              Status
            </label>
            <select
              id="business-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as "all" | BusinessStatus)
              }
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-500"
            >
              <option value="all">Semua</option>
              <option value="active">Aktif</option>
              <option value="suspended">Ditangguhkan</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Bisnis
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Paket
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Titik akses
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Feedback
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Terdaftar
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.id} className="align-middle">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{row.name}</p>
                    <p className="text-xs text-slate-500">
                      {row.ownerName} · {row.category}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={planTone[row.planId]}>{row.planName}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={row.status === "active" ? "emerald" : "rose"}
                    >
                      {row.status === "active" ? "Aktif" : "Ditangguhkan"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.activePoints}
                    <span className="text-slate-400">
                      {" "}
                      / {row.accessPointLimit}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.feedbackCount}
                    <span className="ml-1 text-xs text-slate-400">
                      ({formatRating(row.averageRating)})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {formatDate(row.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant={row.status === "active" ? "secondary" : "primary"}
                      onClick={() => {
                        setError(null);
                        setTarget({
                          row,
                          next:
                            row.status === "active" ? "suspended" : "active",
                        });
                      }}
                    >
                      {row.status === "active" ? "Tangguhkan" : "Aktifkan"}
                    </Button>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center">
                    <p className="text-sm font-medium text-slate-700">
                      Tidak ada bisnis yang cocok
                    </p>
                    <p className="text-xs text-slate-500">
                      Ubah kata kunci atau filter status.
                    </p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={target !== null}
        onClose={() => {
          if (!pending) {
            setTarget(null);
            setError(null);
          }
        }}
        title={
          target?.next === "suspended"
            ? `Tangguhkan ${target.row.name}?`
            : `Aktifkan ${target?.row.name ?? "bisnis"}?`
        }
        description={
          target?.next === "suspended"
            ? "Seluruh halaman feedback publik bisnis ini akan menolak akses sampai diaktifkan kembali. Data dan histori tetap tersimpan."
            : "Bisnis akan dapat menerima feedback kembali dan pemilik dapat mengelola titik akses."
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
              setTarget(null);
              setError(null);
            }}
          >
            Batal
          </Button>
          <Button
            variant={target?.next === "suspended" ? "danger" : "primary"}
            disabled={pending}
            onClick={applyStatus}
          >
            {pending
              ? "Menyimpan…"
              : target?.next === "suspended"
                ? "Tangguhkan"
                : "Aktifkan"}
          </Button>
        </div>
      </Modal>
    </>
  );
}
