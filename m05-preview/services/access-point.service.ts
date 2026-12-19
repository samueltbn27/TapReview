import { randomBytes } from "node:crypto";

import { ASPECTS_BY_VISIT_TYPE } from "@/lib/aspects";
import { APP_URL, MAX_LABEL_LENGTH } from "@/lib/config";
import { AppError } from "@/lib/errors";
import { getDemoState } from "@/lib/mock/store";
import type {
  AccessPoint,
  AccessPointView,
  AuditLog,
  Business,
  PlanUsage,
  ResolvedAccessPoint,
  VisitType,
} from "@/types/domain";

export interface ServiceActor {
  id: string;
  role: "business_owner" | "super_admin";
}

export interface CreateAccessPointInput {
  label?: unknown;
  visitType?: unknown;
}

export interface UpdateAccessPointInput {
  label?: unknown;
  visitType?: unknown;
  active?: unknown;
}

export function buildPublicUrl(publicToken: string): string {
  return `${APP_URL}/f/${publicToken}`;
}

function toView(point: AccessPoint): AccessPointView {
  return {
    ...point,
    publicUrl: buildPublicUrl(point.publicToken),
  };
}

function parseLabel(value: unknown): string {
  if (typeof value !== "string") {
    throw new AppError("VALIDATION_ERROR", "Label titik akses wajib diisi.", 422, {
      label: "Label titik akses wajib diisi.",
    });
  }

  const label = value.trim();

  if (label.length === 0) {
    throw new AppError("VALIDATION_ERROR", "Label titik akses wajib diisi.", 422, {
      label: "Label titik akses wajib diisi.",
    });
  }

  if (label.length > MAX_LABEL_LENGTH) {
    throw new AppError(
      "VALIDATION_ERROR",
      `Label maksimal ${MAX_LABEL_LENGTH} karakter.`,
      422,
      { label: `Label maksimal ${MAX_LABEL_LENGTH} karakter.` },
    );
  }

  return label;
}

export function parseVisitType(value: unknown): VisitType {
  if (value === "dine_in" || value === "takeaway") {
    return value;
  }

  throw new AppError(
    "VALIDATION_ERROR",
    "Tipe kunjungan harus dine_in atau takeaway.",
    422,
    { visitType: "Pilih tipe kunjungan yang valid." },
  );
}

function findBusiness(businessId: string): Business {
  const business = getDemoState().businesses.find(
    (item) => item.id === businessId,
  );

  if (!business) {
    throw new AppError("NOT_FOUND", "Bisnis tidak ditemukan.", 404);
  }

  return business;
}

export function getPlanUsage(businessId: string): PlanUsage {
  const state = getDemoState();
  const subscription = state.subscriptions.find(
    (item) => item.businessId === businessId && item.status === "active",
  );
  const plan =
    state.plans.find((item) => item.id === (subscription?.planId ?? "free")) ??
    state.plans.find((item) => item.id === "free");

  if (!plan) {
    throw new AppError("INTERNAL_ERROR", "Paket Free tidak tersedia.", 500);
  }

  const active = state.accessPoints.filter(
    (point) => point.businessId === businessId && point.active,
  ).length;

  return {
    planId: plan.id,
    planName: plan.name,
    limit: plan.accessPointLimit,
    active,
    remaining: Math.max(0, plan.accessPointLimit - active),
  };
}

function recordAudit(entry: Omit<AuditLog, "id" | "createdAt">): void {
  const state = getDemoState();
  state.auditLogs.unshift({
    ...entry,
    id: `audit-${randomBytes(6).toString("hex")}`,
    createdAt: new Date().toISOString(),
  });
}

function generatePublicToken(): string {
  const state = getDemoState();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const token = randomBytes(16).toString("hex");

    if (!state.accessPoints.some((point) => point.publicToken === token)) {
      return token;
    }
  }

  throw new AppError(
    "INTERNAL_ERROR",
    "Gagal membuat token titik akses unik.",
    500,
  );
}

function assertLimitAvailable(usage: PlanUsage): void {
  if (usage.active >= usage.limit) {
    throw new AppError(
      "ACCESS_POINT_LIMIT_REACHED",
      `Batas paket ${usage.planName} tercapai (${usage.active}/${usage.limit} titik aktif). Nonaktifkan titik lain atau naikkan paket.`,
      409,
    );
  }
}

export function listAccessPoints(businessId: string): {
  points: AccessPointView[];
  usage: PlanUsage;
} {
  findBusiness(businessId);
  const state = getDemoState();

  return {
    points: state.accessPoints
      .filter((point) => point.businessId === businessId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map(toView),
    usage: getPlanUsage(businessId),
  };
}

export function createAccessPoint(
  businessId: string,
  input: CreateAccessPointInput,
  actor: ServiceActor,
): AccessPointView {
  const business = findBusiness(businessId);

  if (business.status !== "active") {
    throw new AppError(
      "BUSINESS_SUSPENDED",
      "Bisnis sedang ditangguhkan. Titik akses baru tidak dapat dibuat.",
      409,
    );
  }

  const label = parseLabel(input.label);
  const visitType = parseVisitType(input.visitType);
  const usage = getPlanUsage(businessId);
  assertLimitAvailable(usage);

  const state = getDemoState();
  const point: AccessPoint = {
    id: `ap-${randomBytes(4).toString("hex")}`,
    businessId,
    publicToken: generatePublicToken(),
    label,
    visitType,
    active: true,
    createdAt: new Date().toISOString(),
  };

  state.accessPoints.push(point);

  recordAudit({
    actorId: actor.id,
    actorRole: actor.role,
    businessId,
    action: "access_point.created",
    targetId: point.id,
    metadata: { label: point.label, visitType: point.visitType },
  });

  return toView(point);
}

export function updateAccessPoint(
  businessId: string,
  pointId: string,
  input: UpdateAccessPointInput,
  actor: ServiceActor,
): AccessPointView {
  findBusiness(businessId);
  const state = getDemoState();
  const point = state.accessPoints.find(
    (item) => item.id === pointId && item.businessId === businessId,
  );

  if (!point) {
    throw new AppError("NOT_FOUND", "Titik akses tidak ditemukan.", 404);
  }

  const label = input.label === undefined ? undefined : parseLabel(input.label);
  const visitType =
    input.visitType === undefined
      ? undefined
      : parseVisitType(input.visitType);

  let action = "access_point.updated";

  if (typeof input.active === "boolean" && input.active !== point.active) {
    if (input.active) {
      const usage = getPlanUsage(businessId);
      assertLimitAvailable(usage);
      action = "access_point.activated";
    } else {
      action = "access_point.deactivated";
    }

    point.active = input.active;
  }

  if (label !== undefined) {
    point.label = label;
  }

  if (visitType !== undefined) {
    point.visitType = visitType;
  }

  recordAudit({
    actorId: actor.id,
    actorRole: actor.role,
    businessId,
    action,
    targetId: point.id,
    metadata: {
      label: point.label,
      visitType: point.visitType,
      active: point.active,
    },
  });

  return toView(point);
}

export function toggleAccessPointAsAdmin(
  pointId: string,
  active: boolean,
  actor: ServiceActor,
): AccessPointView {
  const state = getDemoState();
  const point = state.accessPoints.find((item) => item.id === pointId);

  if (!point) {
    throw new AppError("NOT_FOUND", "Titik akses tidak ditemukan.", 404);
  }

  const business = findBusiness(point.businessId);

  if (active && business.status !== "active") {
    throw new AppError(
      "BUSINESS_SUSPENDED",
      "Aktifkan bisnis terlebih dahulu sebelum mengaktifkan titik akses.",
      409,
    );
  }

  if (active && !point.active) {
    assertLimitAvailable(getPlanUsage(point.businessId));
  }

  point.active = active;

  recordAudit({
    actorId: actor.id,
    actorRole: actor.role,
    businessId: point.businessId,
    action: active
      ? "access_point.activated_by_admin"
      : "access_point.deactivated_by_admin",
    targetId: point.id,
    metadata: { label: point.label },
  });

  return toView(point);
}

export function getAccessPointById(
  pointId: string,
): AccessPointView | null {
  const point = getDemoState().accessPoints.find(
    (item) => item.id === pointId,
  );

  return point ? toView(point) : null;
}

export function getPublicAccessPoint(
  token: string,
): ResolvedAccessPoint | null {
  const state = getDemoState();
  const point = state.accessPoints.find((item) => item.publicToken === token);

  if (!point || !point.active) {
    return null;
  }

  const business = state.businesses.find(
    (item) => item.id === point.businessId,
  );

  if (!business || business.status !== "active") {
    return null;
  }

  return {
    businessName: business.name,
    businessSlug: business.slug,
    category: business.category,
    label: point.label,
    visitType: point.visitType,
    aspects: ASPECTS_BY_VISIT_TYPE[point.visitType],
  };
}
