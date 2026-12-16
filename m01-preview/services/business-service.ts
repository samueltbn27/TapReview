/**
 * Mock service untuk Modul 02 - Business Dashboard
 * Fixture sementara sebelum integrasi dengan M03 auth & API
 * 
 * TODO: Ganti dengan real API calls ke /api/v1/businesses/* setelah M03 siap
 */

import type {
  Business,
  BusinessProfileUpdate,
  Menu,
  MenuCreate,
  MenuUpdate,
  Feedback,
  DashboardAnalytics,
  ApiResponse,
} from "@/types/business";

// Simulasi bisnis demo
const DEMO_BUSINESS: Business = {
  id: "demo-business-001",
  owner_id: "demo-owner-001",
  name: "Kedai Teduh",
  slug: "kedai-teduh",
  category: "Kafe",
  status: "active",
  google_review_url: "https://maps.google.com/?cid=123456789",
  timezone: "Asia/Jakarta",
  created_at: "2026-12-01T08:00:00Z",
  updated_at: "2026-12-15T10:30:00Z",
};

// Simulasi menu
const DEMO_MENUS = [
  {
    id: "menu-001",
    business_id: "demo-business-001",
    name: "Kopi Susu Gula Aren",
    category: "Minuman",
    active: true,
    created_at: "2026-12-01T08:00:00Z",
    updated_at: "2026-12-01T08:00:00Z",
  },
  {
    id: "menu-002",
    business_id: "demo-business-001",
    name: "Nasi Goreng Spesial",
    category: "Makanan",
    active: true,
    created_at: "2026-12-01T08:00:00Z",
    updated_at: "2026-12-01T08:00:00Z",
  },
  {
    id: "menu-003",
    business_id: "demo-business-001",
    name: "Croissant Coklat",
    category: "Makanan",
    active: true,
    created_at: "2026-12-01T08:00:00Z",
    updated_at: "2026-12-01T08:00:00Z",
  },
  {
    id: "menu-004",
    business_id: "demo-business-001",
    name: "Matcha Latte",
    category: "Minuman",
    active: false, // arsip
    created_at: "2026-12-01T08:00:00Z",
    updated_at: "2026-12-10T14:00:00Z",
  },
];

// Simulasi feedback
const DEMO_FEEDBACKS: Feedback[] = [
  {
    id: "fb-001",
    business_id: "demo-business-001",
    access_point_id: "ap-001",
    visit_type: "dine_in",
    overall_rating: 5,
    comment: "Pelayanan sangat ramah, kopinya enak!",
    status: "new",
    created_at: "2026-12-15T14:30:00Z",
    submission_key: "key-001",
  },
  {
    id: "fb-002",
    business_id: "demo-business-001",
    access_point_id: "ap-002",
    visit_type: "takeaway",
    overall_rating: 4,
    comment: "Kemasan rapi, tapi agak lama",
    status: "reviewed",
    created_at: "2026-12-15T12:15:00Z",
    submission_key: "key-002",
  },
  {
    id: "fb-003",
    business_id: "demo-business-001",
    access_point_id: "ap-001",
    visit_type: "dine_in",
    overall_rating: 5,
    comment: null,
    status: "new",
    created_at: "2026-12-14T19:45:00Z",
    submission_key: "key-003",
  },
  {
    id: "fb-004",
    business_id: "demo-business-001",
    access_point_id: "ap-001",
    visit_type: "dine_in",
    overall_rating: 3,
    comment: "Tempat nyaman tapi wifi lemot",
    status: "resolved",
    created_at: "2026-12-13T10:00:00Z",
    submission_key: "key-004",
  },
];

// ============================================
// Business Profile Service
// ============================================

export async function getBusiness(id: string): Promise<Business> {
  // TODO: fetch dari /api/v1/businesses/{id}
  await simulateDelay();
  if (id !== DEMO_BUSINESS.id) {
    throw new Error("Business not found");
  }
  return DEMO_BUSINESS;
}

export async function updateBusiness(
  id: string,
  data: BusinessProfileUpdate
): Promise<Business> {
  // TODO: PATCH /api/v1/businesses/{id}
  await simulateDelay();
  if (id !== DEMO_BUSINESS.id) {
    throw new Error("Business not found");
  }

  // Validasi Google Review URL
  if (data.google_review_url !== null && data.google_review_url !== undefined) {
    validateGoogleReviewUrl(data.google_review_url);
  }

  Object.assign(DEMO_BUSINESS, data, {
    updated_at: new Date().toISOString(),
  });
  return DEMO_BUSINESS;
}

// ============================================
// Menu Service
// ============================================

export async function getMenus(businessId: string): Promise<Menu[]> {
  // TODO: GET /api/v1/businesses/{id}/menus
  await simulateDelay();
  return DEMO_MENUS.filter((m) => m.business_id === businessId);
}

export async function getActiveMenus(businessId: string): Promise<Menu[]> {
  await simulateDelay();
  return DEMO_MENUS.filter(
    (m) => m.business_id === businessId && m.active === true
  );
}

export async function createMenu(
  businessId: string,
  data: MenuCreate
): Promise<Menu> {
  // TODO: POST /api/v1/businesses/{id}/menus
  await simulateDelay();
  const newMenu: Menu = {
    id: `menu-${Date.now()}`,
    business_id: businessId,
    name: data.name,
    category: data.category,
    active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  DEMO_MENUS.push(newMenu);
  return newMenu;
}

export async function updateMenu(
  businessId: string,
  menuId: string,
  data: MenuUpdate
): Promise<Menu> {
  // TODO: PATCH /api/v1/businesses/{id}/menus/{menuId}
  await simulateDelay();
  const index = DEMO_MENUS.findIndex(
    (m) => m.id === menuId && m.business_id === businessId
  );
  if (index === -1) {
    throw new Error("Menu not found");
  }
  DEMO_MENUS[index] = {
    ...DEMO_MENUS[index],
    ...data,
    updated_at: new Date().toISOString(),
  };
  return DEMO_MENUS[index];
}

export async function archiveMenu(
  businessId: string,
  menuId: string
): Promise<Menu> {
  return updateMenu(businessId, menuId, { active: false });
}

// ============================================
// Feedback Service
// ============================================

export async function getFeedbacks(
  businessId: string,
  options?: {
    page?: number;
    pageSize?: number;
    status?: Feedback["status"];
    visitType?: Feedback["visit_type"];
  }
): Promise<ApiResponse<Feedback[]>> {
  // TODO: GET /api/v1/businesses/{id}/feedback
  await simulateDelay();
  let filtered = DEMO_FEEDBACKS.filter((f) => f.business_id === businessId);

  if (options?.status) {
    filtered = filtered.filter((f) => f.status === options.status);
  }
  if (options?.visitType) {
    filtered = filtered.filter((f) => f.visit_type === options.visitType);
  }

  // Sort descending by date
  filtered.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? 20;
  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const data = filtered.slice(start, start + pageSize);

  return {
    data,
    meta: { page, pageSize, total },
  };
}

export async function updateFeedbackStatus(
  businessId: string,
  feedbackId: string,
  status: Feedback["status"]
): Promise<Feedback> {
  // TODO: PATCH /api/v1/businesses/{id}/feedback/{feedbackId}
  await simulateDelay();
  const index = DEMO_FEEDBACKS.findIndex(
    (f) => f.id === feedbackId && f.business_id === businessId
  );
  if (index === -1) {
    throw new Error("Feedback not found");
  }
  DEMO_FEEDBACKS[index].status = status;
  return DEMO_FEEDBACKS[index];
}

// ============================================
// Analytics Service
// ============================================

export async function getAnalytics(
  businessId: string
): Promise<DashboardAnalytics> {
  // TODO: GET /api/v1/businesses/{id}/analytics
  await simulateDelay();
  const feedbacks = DEMO_FEEDBACKS.filter(
    (f) => f.business_id === businessId
  );

  const today = new Date().toDateString();
  const todayFeedbacks = feedbacks.filter(
    (f) => new Date(f.created_at).toDateString() === today
  );

  const totalRating = feedbacks.reduce((sum, f) => sum + f.overall_rating, 0);
  const todayRating = todayFeedbacks.reduce(
    (sum, f) => sum + f.overall_rating,
    0
  );

  return {
    overview: {
      total_feedback: feedbacks.length,
      average_overall_rating:
        feedbacks.length > 0 ? totalRating / feedbacks.length : null,
      feedback_today: todayFeedbacks.length,
      average_today:
        todayFeedbacks.length > 0 ? todayRating / todayFeedbacks.length : null,
    },
    aspect_ratings: [
      { aspect_label: "Makanan/Minuman", average_rating: 4.5, total_ratings: 12 },
      { aspect_label: "Pelayanan", average_rating: 4.8, total_ratings: 12 },
      { aspect_label: "Kebersihan", average_rating: 4.2, total_ratings: 8 },
      { aspect_label: "Kenyamanan", average_rating: 3.9, total_ratings: 8 },
      { aspect_label: "Harga", average_rating: 4.3, total_ratings: 10 },
    ],
    menu_ratings: [
      { menu_name: "Kopi Susu Gula Aren", average_rating: 4.7, total_ratings: 8 },
      { menu_name: "Nasi Goreng Spesial", average_rating: 4.5, total_ratings: 6 },
      { menu_name: "Croissant Coklat", average_rating: 4.2, total_ratings: 4 },
    ],
  };
}

// ============================================
// Helpers
// ============================================

function simulateDelay(ms: number = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function validateGoogleReviewUrl(url: string): void {
  if (!url) return;

  const allowedHosts = [
    "maps.google.com",
    "www.google.com",
    "google.com",
    "g.page",
    "search.google.com",
  ];

  try {
    const parsed = new URL(url);
    const isAllowed = allowedHosts.some(
      (host) => parsed.hostname === host || parsed.hostname.endsWith("." + host)
    );

    if (!isAllowed) {
      throw new Error("URL harus dari Google Maps atau Google Business");
    }

    if (parsed.protocol !== "https:") {
      throw new Error("URL harus menggunakan HTTPS");
    }
  } catch (e) {
    if (e instanceof TypeError) {
      throw new Error("URL tidak valid");
    }
    throw e;
  }
}
