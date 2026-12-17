"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={async () => {
        setPending(true);

        try {
          await fetch("/api/v1/demo/session", { method: "DELETE" });
        } finally {
          router.push("/demo-login");
          router.refresh();
        }
      }}
    >
      {pending ? "Keluar…" : "Keluar"}
    </Button>
  );
}
