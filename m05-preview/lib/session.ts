import { cookies } from "next/headers";

import { DEMO_ADMIN_ID, SESSION_COOKIE } from "@/lib/config";
import { getDemoState } from "@/lib/mock/store";

export type DemoSession =
  | { kind: "admin"; actorId: string; label: string }
  | {
      kind: "owner";
      actorId: string;
      businessId: string;
      label: string;
    };

export const DEMO_ROLES = [
  { value: "admin", label: "Super Admin" },
  { value: "owner:biz-kopi-senja", label: "Pemilik Kopi Senja" },
  { value: "owner:biz-bakso-pak-adha", label: "Pemilik Bakso Pak Adha" },
] as const;

export async function getDemoSession(): Promise<DemoSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;

  if (!raw) {
    return null;
  }

  if (raw === "admin") {
    return {
      kind: "admin",
      actorId: DEMO_ADMIN_ID,
      label: "Super Admin",
    };
  }

  if (raw.startsWith("owner:")) {
    const businessId = raw.slice("owner:".length);
    const business = getDemoState().businesses.find(
      (item) => item.id === businessId,
    );

    if (!business) {
      return null;
    }

    return {
      kind: "owner",
      actorId: business.id,
      businessId: business.id,
      label: `${business.ownerName} · ${business.name}`,
    };
  }

  return null;
}

export async function setDemoSession(value: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function clearDemoSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
