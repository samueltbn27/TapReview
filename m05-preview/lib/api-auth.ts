import { AppError } from "@/lib/errors";
import { getDemoSession, type DemoSession } from "@/lib/session";

export async function requireSession(): Promise<DemoSession> {
  const session = await getDemoSession();

  if (!session) {
    throw new AppError(
      "UNAUTHORIZED",
      "Sesi demo tidak ditemukan. Silakan masuk terlebih dahulu.",
      401,
    );
  }

  return session;
}

export function assertBusinessAccess(
  session: DemoSession,
  businessId: string,
): void {
  if (session.kind === "admin") {
    return;
  }

  if (session.kind === "owner" && session.businessId === businessId) {
    return;
  }

  throw new AppError(
    "FORBIDDEN",
    "Anda tidak memiliki akses ke data bisnis ini.",
    403,
  );
}

export function assertSuperAdmin(session: DemoSession): void {
  if (session.kind !== "admin") {
    throw new AppError(
      "FORBIDDEN",
      "Halaman ini hanya dapat diakses super admin.",
      403,
    );
  }
}
