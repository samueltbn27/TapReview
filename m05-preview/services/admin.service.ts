import { randomBytes } from "node:crypto";

import { AppError } from "@/lib/errors";
import { getDemoState } from "@/lib/mock/store";
import type {
  AdminAccessPointRow,
  AuditLog,
  BusinessRow,
  BusinessStatus,
  Plan,
  SubscriptionRow,
} from "@/types/domain";

import {
  buildPublicUrl,
  getPlanUsage,
  type ServiceActor,
} from "./access-point.service";

export interface Overview {
  businesses: { total: number; active: number; suspended: number };
  accessPoints: { total: number; active: number };
  plans: Array<{ plan: Plan; businesses: number }>;
  feedback: { total: number; averageRating: number | null };
  simulatedRevenue: number;
  recentAudits: AuditLog[];
}

export interface TransactionRow {
  id: string;
  businessName: string;
  planName: string;
  amount: number;
  method: string;
  status: string;
  reference: string;
  createdAt: string;
  isSimulation: boolean;
}

function getPlan(planId: string): Plan {
  const plan = getDemoState().plans.find((item) => item.id === planId);

  if (!plan) {
    throw new AppError("INTERNAL_ERROR", "Paket tidak ditemukan.", 500);
  }

  return plan;
}

export function listBusinessRows(): BusinessRow[] {
  const state = getDemoState();

  return state.businesses
    .map((business) => {
      const subscription = state.subscriptions.find(
        (item) =>
          item.businessId === business.id && item.status === "active",
      );
      const plan = getPlan(subscription?.planId ?? "free");
      const usage = getPlanUsage(business.id);
      const feedback = state.feedbackStats.find(
        (item) => item.businessId === business.id,
      );

      return {
        id: business.id,
        name: business.name,
        ownerName: business.ownerName,
        category: business.category,
        status: business.status,
        planId: plan.id,
        planName: plan.name,
        accessPointLimit: plan.accessPointLimit,
        activePoints: usage.active,
        feedbackCount: feedback?.count ?? 0,
        averageRating: feedback?.averageRating ?? null,
        createdAt: business.createdAt,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getAdminOverview(): Overview {
  const state = getDemoState();
  const rows = listBusinessRows();
  const feedbackTotal = state.feedbackStats.reduce(
    (total, item) => total + item.count,
    0,
  );
  const feedbackWeighted = state.feedbackStats.reduce(
    (total, item) => total + item.count * item.averageRating,
    0,
  );
  const simulatedRevenue = state.transactions
    .filter((item) => item.status === "success" && item.isSimulation)
    .reduce((total, item) => total + item.amount, 0);

  return {
    businesses: {
      total: rows.length,
      active: rows.filter((row) => row.status === "active").length,
      suspended: rows.filter((row) => row.status === "suspended").length,
    },
    accessPoints: {
      total: state.accessPoints.length,
      active: state.accessPoints.filter((point) => point.active).length,
    },
    plans: state.plans.map((plan) => ({
      plan,
      businesses: state.subscriptions.filter(
        (item) => item.planId === plan.id && item.status === "active",
      ).length,
    })),
    feedback: {
      total: feedbackTotal,
      averageRating:
        feedbackTotal === 0
          ? null
          : Math.round((feedbackWeighted / feedbackTotal) * 10) / 10,
    },
    simulatedRevenue,
    recentAudits: state.auditLogs.slice(0, 5),
  };
}

export function listSubscriptionRows(): SubscriptionRow[] {
  const state = getDemoState();

  return state.subscriptions
    .map((subscription) => {
      const business = state.businesses.find(
        (item) => item.id === subscription.businessId,
      );
      const plan = state.plans.find(
        (item) => item.id === subscription.planId,
      );

      return {
        id: subscription.id,
        businessName: business?.name ?? "Bisnis tidak dikenal",
        planName: plan?.name ?? subscription.planId,
        status: subscription.status,
        activatedAt: subscription.activatedAt,
        expiresAt: subscription.expiresAt,
        demo: subscription.planId !== "free",
      };
    })
    .sort((a, b) => a.businessName.localeCompare(b.businessName));
}

export function listTransactionRows(): TransactionRow[] {
  const state = getDemoState();

  return state.transactions
    .map((transaction) => {
      const business = state.businesses.find(
        (item) => item.id === transaction.businessId,
      );
      const plan = state.plans.find(
        (item) => item.id === transaction.planId,
      );

      return {
        id: transaction.id,
        businessName: business?.name ?? "Bisnis tidak dikenal",
        planName: plan?.name ?? transaction.planId,
        amount: transaction.amount,
        method: transaction.method,
        status: transaction.status,
        reference: transaction.reference,
        createdAt: transaction.createdAt,
        isSimulation: transaction.isSimulation,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function listAdminAccessPoints(): AdminAccessPointRow[] {
  const state = getDemoState();

  return state.accessPoints
    .map((point) => {
      const business = state.businesses.find(
        (item) => item.id === point.businessId,
      );

      return {
        ...point,
        publicUrl: buildPublicUrl(point.publicToken),
        businessName: business?.name ?? "Bisnis tidak dikenal",
      };
    })
    .sort((a, b) => a.businessName.localeCompare(b.businessName));
}

export function updateBusinessStatus(
  businessId: string,
  status: unknown,
  actor: ServiceActor,
): BusinessRow {
  if (status !== "active" && status !== "suspended") {
    throw new AppError(
      "VALIDATION_ERROR",
      "Status bisnis harus active atau suspended.",
      422,
      { status: "Status bisnis tidak valid." },
    );
  }

  const state = getDemoState();
  const business = state.businesses.find((item) => item.id === businessId);

  if (!business) {
    throw new AppError("NOT_FOUND", "Bisnis tidak ditemukan.", 404);
  }

  if (business.status !== status) {
    business.status = status satisfies BusinessStatus;
    state.auditLogs.unshift({
      id: `audit-${randomBytes(6).toString("hex")}`,
      actorId: actor.id,
      actorRole: actor.role,
      businessId,
      action: status === "suspended" ? "business.suspended" : "business.activated",
      targetId: businessId,
      metadata: { name: business.name },
      createdAt: new Date().toISOString(),
    });
  }

  const row = listBusinessRows().find((item) => item.id === businessId);

  if (!row) {
    throw new AppError("INTERNAL_ERROR", "Gagal memuat bisnis.", 500);
  }

  return row;
}

export function listAuditLogs(limit = 20): AuditLog[] {
  return getDemoState().auditLogs.slice(0, limit);
}
