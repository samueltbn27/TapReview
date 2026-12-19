import type {
  AccessPoint,
  AuditLog,
  Business,
  FeedbackStat,
  Plan,
  Subscription,
  SubscriptionTransaction,
} from "@/types/domain";

const now = Date.now();
const daysAgo = (days: number) => new Date(now - days * 86_400_000).toISOString();
const daysFromNow = (days: number) =>
  new Date(now + days * 86_400_000).toISOString();

function buildPlans(): Plan[] {
  return [
    {
      id: "free",
      name: "Free",
      monthlyPrice: 0,
      accessPointLimit: 1,
      features: [
        "1 titik akses aktif",
        "Feedback dan rating dasar",
        "Dashboard ringkasan",
      ],
    },
    {
      id: "pro",
      name: "Pro",
      monthlyPrice: 29_000,
      accessPointLimit: 10,
      features: [
        "10 titik akses aktif",
        "Analitik aspek dan menu",
        "Pengelolaan feedback lanjutan",
      ],
    },
    {
      id: "business",
      name: "Business",
      monthlyPrice: 79_000,
      accessPointLimit: 30,
      features: [
        "30 titik akses aktif",
        "Analitik lanjutan",
        "Custom branding (rencana)",
      ],
    },
  ];
}

function buildBusinesses(): Business[] {
  return [
    {
      id: "biz-kopi-senja",
      ownerName: "Rizal Demo",
      name: "Kopi Senja",
      slug: "kopi-senja",
      category: "Coffee shop",
      status: "active",
      createdAt: daysAgo(42),
    },
    {
      id: "biz-bakso-pak-adha",
      ownerName: "Adha Demo",
      name: "Bakso Pak Adha",
      slug: "bakso-pak-adha",
      category: "Restoran",
      status: "active",
      createdAt: daysAgo(21),
    },
  ];
}

function buildSubscriptions(): Subscription[] {
  return [
    {
      id: "sub-kopi-senja",
      businessId: "biz-kopi-senja",
      planId: "pro",
      status: "active",
      activatedAt: daysAgo(41),
      expiresAt: daysFromNow(12),
      autoRenew: false,
    },
    {
      id: "sub-bakso-pak-adha",
      businessId: "biz-bakso-pak-adha",
      planId: "free",
      status: "active",
      activatedAt: daysAgo(20),
      expiresAt: null,
      autoRenew: false,
    },
  ];
}

function buildAccessPoints(): AccessPoint[] {
  return [
    {
      id: "ap-kopi-meja-01",
      businessId: "biz-kopi-senja",
      publicToken: "8f2c1d4e6a9b7c3d5e1f0a2b4c6d8e9f",
      label: "Meja 01",
      visitType: "dine_in",
      active: true,
      createdAt: daysAgo(40),
    },
    {
      id: "ap-kopi-meja-02",
      businessId: "biz-kopi-senja",
      publicToken: "1a3b5c7d9e2f4a6b8c0d1e3f5a7b9c2d",
      label: "Meja 02",
      visitType: "dine_in",
      active: true,
      createdAt: daysAgo(40),
    },
    {
      id: "ap-kopi-struk",
      businessId: "biz-kopi-senja",
      publicToken: "4c6e8a0b2d4f6a8c0e2b4d6f8a0c2e4b",
      label: "QR Struk Takeaway",
      visitType: "takeaway",
      active: true,
      createdAt: daysAgo(12),
    },
    {
      id: "ap-bakso-meja-01",
      businessId: "biz-bakso-pak-adha",
      publicToken: "9b1d3f5a7c9e0b2d4f6a8c0e2b4d6f8a",
      label: "Meja 01",
      visitType: "dine_in",
      active: true,
      createdAt: daysAgo(19),
    },
  ];
}

function buildTransactions(): SubscriptionTransaction[] {
  return [
    {
      id: "trx-demo-001",
      businessId: "biz-kopi-senja",
      planId: "pro",
      amount: 29_000,
      method: "qris_demo",
      status: "success",
      isSimulation: true,
      reference: "SIM-2026-001",
      createdAt: daysAgo(41),
    },
    {
      id: "trx-demo-002",
      businessId: "biz-kopi-senja",
      planId: "business",
      amount: 79_000,
      method: "va_demo",
      status: "failed",
      isSimulation: true,
      reference: "SIM-2026-002",
      createdAt: daysAgo(6),
    },
  ];
}

function buildFeedbackStats(): FeedbackStat[] {
  return [
    {
      businessId: "biz-kopi-senja",
      count: 24,
      averageRating: 4.6,
      lastAt: daysAgo(0),
    },
    {
      businessId: "biz-bakso-pak-adha",
      count: 9,
      averageRating: 4.1,
      lastAt: daysAgo(3),
    },
  ];
}

function buildAuditLogs(): AuditLog[] {
  return [
    {
      id: "audit-demo-001",
      actorId: "user-super-admin",
      actorRole: "super_admin",
      businessId: "biz-bakso-pak-adha",
      action: "business.activated",
      targetId: "biz-bakso-pak-adha",
      metadata: { reason: "Verifikasi data bisnis selesai" },
      createdAt: daysAgo(4),
    },
    {
      id: "audit-demo-002",
      actorId: "biz-kopi-senja",
      actorRole: "business_owner",
      businessId: "biz-kopi-senja",
      action: "access_point.created",
      targetId: "ap-kopi-struk",
      metadata: { label: "QR Struk Takeaway", visitType: "takeaway" },
      createdAt: daysAgo(12),
    },
  ];
}

export interface DemoState {
  plans: Plan[];
  businesses: Business[];
  subscriptions: Subscription[];
  accessPoints: AccessPoint[];
  transactions: SubscriptionTransaction[];
  feedbackStats: FeedbackStat[];
  auditLogs: AuditLog[];
}

export function createSeedState(): DemoState {
  return {
    plans: buildPlans(),
    businesses: buildBusinesses(),
    subscriptions: buildSubscriptions(),
    accessPoints: buildAccessPoints(),
    transactions: buildTransactions(),
    feedbackStats: buildFeedbackStats(),
    auditLogs: buildAuditLogs(),
  };
}
