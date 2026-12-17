import { beforeEach, describe, expect, it } from "vitest";

import { AppError } from "@/lib/errors";
import { getDemoState, resetDemoStore } from "@/lib/mock/store";
import {
  createAccessPoint,
  getPublicAccessPoint,
  listAccessPoints,
  toggleAccessPointAsAdmin,
  updateAccessPoint,
} from "@/services/access-point.service";
import {
  getAdminOverview,
  updateBusinessStatus,
} from "@/services/admin.service";

const PRO_BUSINESS = "biz-kopi-senja";
const FREE_BUSINESS = "biz-bakso-pak-adha";
const OWNER = { id: PRO_BUSINESS, role: "business_owner" as const };
const ADMIN = { id: "user-super-admin", role: "super_admin" as const };

function captureError(action: () => unknown): AppError {
  try {
    action();
  } catch (error) {
    if (error instanceof AppError) {
      return error;
    }

    throw error;
  }

  throw new Error("Expected action to throw AppError.");
}

beforeEach(() => {
  resetDemoStore();
});

describe("batas titik akses per paket", () => {
  it("menolak titik baru pada paket Free yang sudah penuh", () => {
    const usage = listAccessPoints(FREE_BUSINESS).usage;

    expect(usage.planId).toBe("free");
    expect(usage.active).toBe(1);
    expect(usage.limit).toBe(1);

    const error = captureError(() =>
      createAccessPoint(
        FREE_BUSINESS,
        { label: "Meja 02", visitType: "dine_in" },
        { id: FREE_BUSINESS, role: "business_owner" },
      ),
    );

    expect(error.code).toBe("ACCESS_POINT_LIMIT_REACHED");
    expect(error.status).toBe(409);
  });

  it("mengizinkan Pro sampai 10 titik lalu menolak titik ke-11", () => {
    for (let index = 1; index <= 7; index += 1) {
      createAccessPoint(
        PRO_BUSINESS,
        { label: `Meja ${index + 2}`, visitType: "dine_in" },
        OWNER,
      );
    }

    const full = listAccessPoints(PRO_BUSINESS).usage;
    expect(full.active).toBe(10);
    expect(full.remaining).toBe(0);

    const error = captureError(() =>
      createAccessPoint(
        PRO_BUSINESS,
        { label: "Meja 20", visitType: "dine_in" },
        OWNER,
      ),
    );

    expect(error.code).toBe("ACCESS_POINT_LIMIT_REACHED");
  });

  it("mengizinkan aktivasi ulang setelah satu titik dinonaktifkan", () => {
    const target = listAccessPoints(PRO_BUSINESS).points[0];

    updateAccessPoint(PRO_BUSINESS, target.id, { active: false }, OWNER);
    expect(listAccessPoints(PRO_BUSINESS).usage.active).toBe(2);

    const reactivated = updateAccessPoint(
      PRO_BUSINESS,
      target.id,
      { active: true },
      OWNER,
    );

    expect(reactivated.active).toBe(true);
    expect(reactivated.publicToken).toBe(target.publicToken);
    expect(listAccessPoints(PRO_BUSINESS).usage.active).toBe(3);
  });
});

describe("isolasi tenant", () => {
  it("menolak perubahan titik akses milik bisnis lain", () => {
    const otherPoint = listAccessPoints(PRO_BUSINESS).points[0];

    const error = captureError(() =>
      updateAccessPoint(
        FREE_BUSINESS,
        otherPoint.id,
        { label: "Diambil alih" },
        { id: FREE_BUSINESS, role: "business_owner" },
      ),
    );

    expect(error.code).toBe("NOT_FOUND");
    expect(error.status).toBe(404);
  });
});

describe("validasi masukan", () => {
  it("menolak label kosong dan tipe kunjungan tidak dikenal", () => {
    const emptyLabel = captureError(() =>
      createAccessPoint(PRO_BUSINESS, { label: "   ", visitType: "dine_in" }, OWNER),
    );
    expect(emptyLabel.code).toBe("VALIDATION_ERROR");
    expect(emptyLabel.fieldErrors?.label).toBeTruthy();

    const badVisitType = captureError(() =>
      createAccessPoint(
        PRO_BUSINESS,
        { label: "Meja X", visitType: "delivery" },
        OWNER,
      ),
    );
    expect(badVisitType.code).toBe("VALIDATION_ERROR");
    expect(badVisitType.fieldErrors?.visitType).toBeTruthy();
  });
});

describe("resolve publik", () => {
  it("mengembalikan aspek berbeda untuk dine-in dan takeaway", () => {
    const points = listAccessPoints(PRO_BUSINESS).points;
    const dineIn = points.find((point) => point.visitType === "dine_in");
    const takeaway = points.find((point) => point.visitType === "takeaway");

    expect(dineIn).toBeDefined();
    expect(takeaway).toBeDefined();

    const dineInResolved = getPublicAccessPoint(dineIn!.publicToken);
    const takeawayResolved = getPublicAccessPoint(takeaway!.publicToken);

    expect(dineInResolved?.aspects.map((aspect) => aspect.code)).toContain(
      "kebersihan",
    );
    expect(takeawayResolved?.aspects.map((aspect) => aspect.code)).toContain(
      "kemasan",
    );
    expect(takeawayResolved?.aspects.map((aspect) => aspect.code)).not.toContain(
      "kebersihan",
    );
  });

  it("menolak token nonaktif dan bisnis yang ditangguhkan", () => {
    const point = listAccessPoints(PRO_BUSINESS).points[0];
    expect(getPublicAccessPoint(point.publicToken)).not.toBeNull();

    toggleAccessPointAsAdmin(point.id, false, ADMIN);
    expect(getPublicAccessPoint(point.publicToken)).toBeNull();

    toggleAccessPointAsAdmin(point.id, true, ADMIN);
    expect(getPublicAccessPoint(point.publicToken)).not.toBeNull();

    updateBusinessStatus(PRO_BUSINESS, "suspended", ADMIN);
    expect(getPublicAccessPoint(point.publicToken)).toBeNull();

    updateBusinessStatus(PRO_BUSINESS, "active", ADMIN);
    expect(getPublicAccessPoint(point.publicToken)).not.toBeNull();
  });
});

describe("audit dan ringkasan admin", () => {
  it("mencatat audit saat bisnis ditangguhkan dan menghitung metrik", () => {
    const before = getAdminOverview();
    const auditCount = getDemoState().auditLogs.length;

    updateBusinessStatus(PRO_BUSINESS, "suspended", ADMIN);

    expect(getDemoState().auditLogs.length).toBe(auditCount + 1);
    expect(getDemoState().auditLogs[0]?.action).toBe("business.suspended");

    const after = getAdminOverview();
    expect(after.businesses.suspended).toBe(
      before.businesses.suspended + 1,
    );
    expect(after.businesses.active).toBe(before.businesses.active - 1);
  });

  it("tidak mengubah histori feedback saat titik dinonaktifkan", () => {
    const point = listAccessPoints(PRO_BUSINESS).points[0];
    const feedbackBefore = getDemoState().feedbackStats.find(
      (item) => item.businessId === PRO_BUSINESS,
    )?.count;

    toggleAccessPointAsAdmin(point.id, false, ADMIN);

    const feedbackAfter = getDemoState().feedbackStats.find(
      (item) => item.businessId === PRO_BUSINESS,
    )?.count;

    expect(feedbackAfter).toBe(feedbackBefore);
  });
});
