// Narrow view of the Gate 03 Supabase schema available to authenticated users.
// Privileged feedback and subscription RPCs are deliberately absent.
type Table<Row> = { Row: Row; Insert: never; Update: never; Relationships: [] };
type Rpc<Args, Returns> = { Args: Args; Returns: Returns };

type VisitType = "dine_in" | "takeaway";
type BusinessStatus = "active" | "suspended";
type FeedbackStatus = "new" | "reviewed" | "resolved";
type PlanId = "free" | "pro" | "business";
type Entitlement = {
  planId: PlanId | null; limit: number; activePoints: number; expiresAt: string | null;
  detailedAnalytics: boolean; advancedAnalytics: boolean;
};
export type Analytics = {
  count: number; average: number | null; detailed: boolean; advanced: boolean;
  aspects: { id: string; label: string; count: number; average: number | null }[];
  menus: Analytics["aspects"];
  byVisit: Analytics["aspects"];
  byAccessPoint: Analytics["aspects"];
};
type BusinessInput = { p_business_id: string };

type Menu = { id: string; name: string; category: string | null };
type Point = { id: string; token: string; label: string; visitType: VisitType; active: boolean };
type AdminBusiness = {
  id: string; name: string; status: BusinessStatus; planId: PlanId | null;
  activePoints: number; feedbackCount: number;
};

export type UserSchema = {
  public: {
    Tables: {
      profiles: Table<{ id: string; role: "business_owner" | "super_admin" }>;
      businesses: Table<{ id: string; owner_id: string; name: string; status: BusinessStatus; category: string | null; logo_url: string | null; google_review_url: string | null }>;
      menus: Table<Menu & { business_id: string; active: boolean }>;
      access_points: Table<{
        id: string; business_id: string; public_token: string; label: string;
        visit_type: VisitType; active: boolean; created_at: string;
      }>;
      business_subscriptions: Table<{ id: string; business_id: string; plan_id: PlanId; status: string; activated_at: string; expires_at: string | null }>;
      subscription_transactions: Table<{ id: string; business_id: string; plan_id: PlanId; reference: string; status: string; amount: number; method: string; created_at: string }>;
      feedback_aspect_ratings: Table<{ feedback_id: string; business_id: string; aspect_label_snapshot: string; rating: number }>;
      feedback_menu_ratings: Table<{ feedback_id: string; business_id: string; menu_name_snapshot: string; rating: number }>;
      feedbacks: Table<{
        id: string; business_id: string; access_point_id: string; visit_type: VisitType;
        overall_rating: 1 | 2 | 3 | 4 | 5; comment: string | null;
        status: FeedbackStatus; created_at: string;
      }>;
    };
    Views: Record<never, never>;
    Functions: {
      onboard_merchant: Rpc<{
        p_display_name: string; p_business_name: string; p_category?: string | null;
      }, { businessId: string }>;
      get_entitlements: Rpc<BusinessInput, Entitlement>;
      switch_to_free: Rpc<BusinessInput, Entitlement>;
      create_menu: Rpc<BusinessInput & { p_name: string; p_category?: string | null }, Menu>;
      create_access_point: Rpc<BusinessInput & { p_label: string; p_visit_type: VisitType }, Point>;
      set_access_point_active: Rpc<BusinessInput & { p_access_point_id: string; p_active: boolean }, {
        id: string; active: boolean;
      }>;
      set_feedback_status: Rpc<BusinessInput & { p_feedback_id: string; p_status: FeedbackStatus }, {
        id: string; status: FeedbackStatus;
      }>;
      update_business_profile: Rpc<BusinessInput & {
        p_name: string; p_category: string | null; p_google_review_url: string | null; p_logo_url: string | null;
      }, undefined>;
      update_menu: Rpc<BusinessInput & { p_menu_id: string; p_name: string; p_category: string | null; p_active: boolean }, undefined>;
      update_access_point: Rpc<BusinessInput & { p_access_point_id: string; p_label: string; p_visit_type: VisitType; p_active: boolean }, undefined>;
      admin_set_business_status: Rpc<BusinessInput & { p_status: BusinessStatus }, { id: string; status: BusinessStatus }>;
      admin_disable_access_point: Rpc<{ p_access_point_id: string }, undefined>;
      business_analytics: Rpc<BusinessInput & { p_from?: string }, Analytics>;
      admin_overview: Rpc<Record<never, never>, AdminBusiness[]>;
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
