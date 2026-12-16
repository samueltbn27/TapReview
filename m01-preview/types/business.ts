// Kontrak data sesuai PRD section 9 & 10 untuk Modul 02
export interface Business {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  category: string;
  status: "active" | "suspended";
  google_review_url: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface BusinessProfileUpdate {
  name?: string;
  category?: string;
  google_review_url?: string | null;
}

export interface Menu {
  id: string;
  business_id: string;
  name: string;
  category: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuCreate {
  name: string;
  category: string;
}

export interface MenuUpdate {
  name?: string;
  category?: string;
  active?: boolean;
}

export interface Feedback {
  id: string;
  business_id: string;
  access_point_id: string;
  visit_type: "dine_in" | "takeaway";
  overall_rating: number;
  comment: string | null;
  status: "new" | "reviewed" | "resolved";
  created_at: string;
  submission_key: string;
}

export interface FeedbackAspectRating {
  feedback_id: string;
  aspect_id: string;
  aspect_label_snapshot: string;
  rating: number;
}

export interface FeedbackMenuRating {
  feedback_id: string;
  menu_id: string;
  menu_name_snapshot: string;
  rating: number;
}

export interface DashboardAnalytics {
  overview: {
    total_feedback: number;
    average_overall_rating: number | null;
    feedback_today: number;
    average_today: number | null;
  };
  aspect_ratings: Array<{
    aspect_label: string;
    average_rating: number;
    total_ratings: number;
  }>;
  menu_ratings: Array<{
    menu_name: string;
    average_rating: number;
    total_ratings: number;
  }>;
}

export interface ApiResponse<T> {
  data: T;
  meta?: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string>;
  };
}
