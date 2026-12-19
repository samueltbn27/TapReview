"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";

const roles = [
  {
    value: "admin",
    title: "Super Admin",
    description:
      "Monitoring bisnis, langganan simulasi, dan seluruh titik akses platform.",
    tone: "border-teal-200 bg-teal-50/50",
  },
  {
    value: "owner:biz-kopi-senja",
    title: "Pemilik Kopi Senja",
    description:
      "Bisnis aktif dengan paket Pro (10 titik). Gunakan untuk demo pembuatan QR.",
    tone: "border-slate-200 bg-white",
  },
  {
    value: "owner:biz-bakso-pak-adha",
    title: "Pemilik Bakso Pak Adha",
    description:
      "Bisnis aktif dengan paket Free (1 titik). Gunakan untuk demo batas paket; super admin dapat menangguhkannya saat demo.",
    tone: "border-slate-200 bg-white",
  },
];

export function DemoLoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function signIn(role: string) {
    setPending(role);
    setError(null);

    try {
      const response = await fetch("/api/v1/demo/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const payload = (await response.json()) as {
        data?: { redirectTo?: string };
        error?: { message?: string };
      };

      if (!response.ok || !payload.data?.redirectTo) {
        throw new Error(
          payload.error?.message ?? "Gagal membuat sesi demo.",
        );
      }

      router.push(payload.data!.redirectTo!);
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Terjadi kesalahan.",
      );
      setPending(null);
    }
  }

  return (
    <div className="space-y-4">
      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {error}
        </p>
      ) : null}

      <div className="grid gap-3">
        {roles.map((role) => (
          <div
            key={role.value}
            className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${role.tone}`}
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {role.title}
              </p>
              <p className="mt-0.5 text-sm text-slate-500">
                {role.description}
              </p>
            </div>
            <Button
              variant={role.value === "admin" ? "primary" : "secondary"}
              disabled={pending !== null}
              onClick={() => signIn(role.value)}
              className="shrink-0"
            >
              {pending === role.value ? "Membuka…" : "Masuk"}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
