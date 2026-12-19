import type { IncomingMessage, ServerResponse } from "node:http";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { M03Config } from "./config.js";
import {
  adminBusinessStatusInput,
  businessProfileInput,
  createAccessPointInput,
  createMenuInput,
  feedbackStatusInput,
  MAX_PRIVATE_BODY_BYTES,
  onboardInput,
  simulateSubscriptionInput,
  switchSubscriptionInput,
  updateAccessPointInput,
  updateMenuInput,
  uuidSchema,
} from "./contract.js";
import { extractBearerToken, readBoundedJson, sendError, sendJson, sendRpcError } from "./http.js";
import { createServiceClient, createUserClient } from "./supabase.js";

interface Identity {
  userId: string;
  role: "business_owner" | "super_admin";
  supabase: SupabaseClient;
}

async function authenticate(
  config: M03Config,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<Identity | null> {
  const token = extractBearerToken(req);
  if (!token) {
    sendError(res, 401, "AUTH_REQUIRED", "Silakan masuk terlebih dahulu.");
    return null;
  }

  const supabase = createUserClient(config, token);
  if (!supabase) {
    sendError(res, 500, "INTERNAL_ERROR", "Konfigurasi Supabase belum lengkap.");
    return null;
  }

  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) {
    sendError(res, 401, "AUTH_REQUIRED", "Sesi tidak valid atau sudah kedaluwarsa.");
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle();

  const role =
    profile?.role === "super_admin" || profile?.role === "business_owner"
      ? profile.role
      : "business_owner";

  return { userId: userData.user.id, role, supabase };
}

async function authorizeBusiness(
  config: M03Config,
  req: IncomingMessage,
  res: ServerResponse,
  businessId: string,
): Promise<Identity | null> {
  const identity = await authenticate(config, req, res);
  if (!identity) return null;
  if (!uuidSchema.safeParse(businessId).success) {
    sendError(res, 422, "VALIDATION_ERROR", "ID bisnis tidak valid.");
    return null;
  }
  if (identity.role !== "business_owner") {
    sendError(res, 403, "FORBIDDEN", "Akses tidak diizinkan.");
    return null;
  }

  const { data, error } = await identity.supabase
    .from("businesses")
    .select("id")
    .eq("id", businessId)
    .eq("owner_id", identity.userId)
    .maybeSingle();

  if (error) {
    sendRpcError(res, error);
    return null;
  }
  if (!data) {
    sendError(res, 403, "FORBIDDEN", "Akses tidak diizinkan.");
    return null;
  }
  return identity;
}

async function authorizeAdmin(
  config: M03Config,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<Identity | null> {
  const identity = await authenticate(config, req, res);
  if (!identity) return null;
  if (identity.role !== "super_admin") {
    sendError(res, 403, "FORBIDDEN", "Akses admin ditolak.");
    return null;
  }
  return identity;
}

async function readPrivateJson(req: IncomingMessage, res: ServerResponse): Promise<unknown | undefined> {
  const parsed = await readBoundedJson(req, MAX_PRIVATE_BODY_BYTES);
  if (parsed.kind === "too-large") {
    sendError(res, 413, "BODY_TOO_LARGE", "Ukuran kiriman terlalu besar.");
    return undefined;
  }
  if (parsed.kind !== "ok") {
    sendError(res, 422, "VALIDATION_ERROR", "Periksa kembali isian Anda.");
    return undefined;
  }
  return parsed.data;
}

export async function handleOnboardMerchant(
  config: M03Config,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const identity = await authenticate(config, req, res);
  if (!identity) return;
  const raw = await readPrivateJson(req, res);
  if (raw === undefined) return;
  const input = onboardInput.safeParse(raw);
  if (!input.success) {
    sendError(res, 422, "VALIDATION_ERROR", "Periksa nama dan kategori bisnis.");
    return;
  }

  const { data, error } = await identity.supabase.rpc("onboard_merchant", {
    p_display_name: input.data.displayName,
    p_business_name: input.data.businessName,
    p_category: input.data.category ?? null,
  });
  if (error) {
    sendRpcError(res, error);
    return;
  }
  sendJson(res, 200, { data });
}

export async function handleBusinessRoute(
  config: M03Config,
  req: IncomingMessage,
  res: ServerResponse,
  businessId: string,
  rest: string[],
  searchParams: URLSearchParams,
): Promise<boolean> {
  const method = req.method ?? "GET";

  // /api/v1/businesses/:businessId
  if (rest.length === 0) {
    const identity = await authorizeBusiness(config, req, res, businessId);
    if (!identity) return true;

    if (method === "GET") {
      const { data, error } = await identity.supabase
        .from("businesses")
        .select("id,name,category,logo_url,google_review_url,status")
        .eq("id", businessId)
        .single();
      if (error) {
        sendRpcError(res, error);
        return true;
      }
      sendJson(res, 200, {
        data: {
          id: data.id,
          name: data.name,
          status: data.status,
          category: data.category,
          logoUrl: data.logo_url,
          googleReviewUrl: data.google_review_url,
        },
      });
      return true;
    }

    if (method === "PATCH") {
      const raw = await readPrivateJson(req, res);
      if (raw === undefined) return true;
      const input = businessProfileInput.safeParse(raw);
      if (!input.success) {
        sendError(res, 422, "VALIDATION_ERROR", "Periksa profil bisnis.");
        return true;
      }
      const { error } = await identity.supabase.rpc("update_business_profile", {
        p_business_id: businessId,
        p_name: input.data.name,
        p_category: input.data.category,
        p_google_review_url: input.data.googleReviewUrl,
        p_logo_url: input.data.logoUrl,
      });
      if (error) {
        sendRpcError(res, error);
        return true;
      }
      sendJson(res, 200, { data: { id: businessId } });
      return true;
    }
    return false;
  }

  // /api/v1/businesses/:businessId/menus
  if (rest[0] === "menus" && rest.length === 1) {
    const identity = await authorizeBusiness(config, req, res, businessId);
    if (!identity) return true;

    if (method === "GET") {
      const { data, error } = await identity.supabase
        .from("menus")
        .select("id,name,category,active")
        .eq("business_id", businessId)
        .order("name")
        .order("id");
      if (error) {
        sendRpcError(res, error);
        return true;
      }
      sendJson(res, 200, { data: data ?? [] });
      return true;
    }

    if (method === "POST") {
      const raw = await readPrivateJson(req, res);
      if (raw === undefined) return true;
      const input = createMenuInput.safeParse(raw);
      if (!input.success) {
        sendError(res, 422, "VALIDATION_ERROR", "Periksa nama dan kategori menu.");
        return true;
      }
      const { data, error } = await identity.supabase.rpc("create_menu", {
        p_business_id: businessId,
        p_name: input.data.name,
        p_category: input.data.category,
      });
      if (error) {
        sendRpcError(res, error);
        return true;
      }
      sendJson(res, 201, { data });
      return true;
    }
    return false;
  }

  // /api/v1/businesses/:businessId/menus/:menuId
  if (rest[0] === "menus" && rest.length === 2 && method === "PATCH") {
    const menuId = rest[1] ?? "";
    if (!uuidSchema.safeParse(menuId).success) {
      sendError(res, 422, "VALIDATION_ERROR", "ID menu tidak valid.");
      return true;
    }
    const identity = await authorizeBusiness(config, req, res, businessId);
    if (!identity) return true;
    const raw = await readPrivateJson(req, res);
    if (raw === undefined) return true;
    const input = updateMenuInput.safeParse(raw);
    if (!input.success) {
      sendError(res, 422, "VALIDATION_ERROR", "Periksa nama, kategori, dan status menu.");
      return true;
    }
    const { error } = await identity.supabase.rpc("update_menu", {
      p_business_id: businessId,
      p_menu_id: menuId,
      p_name: input.data.name,
      p_category: input.data.category,
      p_active: input.data.active,
    });
    if (error) {
      sendRpcError(res, error);
      return true;
    }
    sendJson(res, 200, { data: { id: menuId } });
    return true;
  }

  // /api/v1/businesses/:businessId/access-points
  if (rest[0] === "access-points" && rest.length === 1) {
    const identity = await authorizeBusiness(config, req, res, businessId);
    if (!identity) return true;

    if (method === "GET") {
      const { data, error } = await identity.supabase
        .from("access_points")
        .select("id,label,public_token,visit_type,active,created_at")
        .eq("business_id", businessId)
        .order("created_at")
        .order("id");
      if (error) {
        sendRpcError(res, error);
        return true;
      }
      sendJson(res, 200, {
        data: (data ?? []).map((p) => ({
          id: p.id,
          token: p.public_token,
          label: p.label,
          visitType: p.visit_type,
          active: p.active,
          createdAt: p.created_at,
        })),
      });
      return true;
    }

    if (method === "POST") {
      const raw = await readPrivateJson(req, res);
      if (raw === undefined) return true;
      const input = createAccessPointInput.safeParse(raw);
      if (!input.success) {
        sendError(res, 422, "VALIDATION_ERROR", "Periksa nama titik dan tipe kunjungan.");
        return true;
      }
      const { data, error } = await identity.supabase.rpc("create_access_point", {
        p_business_id: businessId,
        p_label: input.data.label,
        p_visit_type: input.data.visitType,
      });
      if (error) {
        sendRpcError(res, error);
        return true;
      }
      sendJson(res, 201, { data });
      return true;
    }
    return false;
  }

  // /api/v1/businesses/:businessId/access-points/:pointId
  if (rest[0] === "access-points" && rest.length === 2 && method === "PATCH") {
    const pointId = rest[1] ?? "";
    if (!uuidSchema.safeParse(pointId).success) {
      sendError(res, 422, "VALIDATION_ERROR", "ID titik akses tidak valid.");
      return true;
    }
    const identity = await authorizeBusiness(config, req, res, businessId);
    if (!identity) return true;
    const raw = await readPrivateJson(req, res);
    if (raw === undefined) return true;
    const input = updateAccessPointInput.safeParse(raw);
    if (!input.success) {
      sendError(res, 422, "VALIDATION_ERROR", "Periksa data titik akses.");
      return true;
    }

    if (input.data.label !== undefined && input.data.visitType !== undefined) {
      const { error } = await identity.supabase.rpc("update_access_point", {
        p_business_id: businessId,
        p_access_point_id: pointId,
        p_label: input.data.label,
        p_visit_type: input.data.visitType,
        p_active: input.data.active,
      });
      if (error) {
        sendRpcError(res, error);
        return true;
      }
      sendJson(res, 200, { data: { id: pointId, active: input.data.active } });
      return true;
    }

    const { data, error } = await identity.supabase.rpc("set_access_point_active", {
      p_business_id: businessId,
      p_access_point_id: pointId,
      p_active: input.data.active,
    });
    if (error) {
      sendRpcError(res, error);
      return true;
    }
    sendJson(res, 200, { data });
    return true;
  }

  // /api/v1/businesses/:businessId/feedback
  if (rest[0] === "feedback" && rest.length === 1 && method === "GET") {
    const identity = await authorizeBusiness(config, req, res, businessId);
    if (!identity) return true;
    const { data, error } = await identity.supabase
      .from("feedbacks")
      .select("id,access_point_id,visit_type,overall_rating,comment,status,created_at")
      .eq("business_id", businessId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(100);
    if (error) {
      sendRpcError(res, error);
      return true;
    }
    sendJson(res, 200, {
      data: (data ?? []).map((f) => ({
        id: f.id,
        accessPointId: f.access_point_id,
        visitType: f.visit_type,
        overallRating: f.overall_rating,
        comment: f.comment,
        status: f.status,
        submittedAt: f.created_at,
      })),
    });
    return true;
  }

  // /api/v1/businesses/:businessId/feedback/:feedbackId
  if (rest[0] === "feedback" && rest.length === 2 && method === "PATCH") {
    const feedbackId = rest[1] ?? "";
    if (!uuidSchema.safeParse(feedbackId).success) {
      sendError(res, 422, "VALIDATION_ERROR", "ID feedback tidak valid.");
      return true;
    }
    const identity = await authorizeBusiness(config, req, res, businessId);
    if (!identity) return true;
    const raw = await readPrivateJson(req, res);
    if (raw === undefined) return true;
    const input = feedbackStatusInput.safeParse(raw);
    if (!input.success) {
      sendError(res, 422, "VALIDATION_ERROR", "Status tindak lanjut tidak valid.");
      return true;
    }
    const { data, error } = await identity.supabase.rpc("set_feedback_status", {
      p_business_id: businessId,
      p_feedback_id: feedbackId,
      p_status: input.data.status,
    });
    if (error) {
      sendRpcError(res, error);
      return true;
    }
    sendJson(res, 200, { data });
    return true;
  }

  // /api/v1/businesses/:businessId/analytics
  if (rest[0] === "analytics" && rest.length === 1 && method === "GET") {
    const identity = await authorizeBusiness(config, req, res, businessId);
    if (!identity) return true;
    const fromParam = searchParams.get("from");
    const { data, error } = await identity.supabase.rpc("business_analytics", {
      p_business_id: businessId,
      ...(fromParam ? { p_from: fromParam } : {}),
    });
    if (error) {
      sendRpcError(res, error);
      return true;
    }
    sendJson(res, 200, { data });
    return true;
  }

  // /api/v1/businesses/:businessId/subscription
  if (rest[0] === "subscription" && rest.length === 1) {
    const identity = await authorizeBusiness(config, req, res, businessId);
    if (!identity) return true;

    if (method === "GET") {
      const { data, error } = await identity.supabase.rpc("get_entitlements", {
        p_business_id: businessId,
      });
      if (error) {
        sendRpcError(res, error);
        return true;
      }
      sendJson(res, 200, { data });
      return true;
    }

    if (method === "PATCH") {
      const raw = await readPrivateJson(req, res);
      if (raw === undefined) return true;
      const input = switchSubscriptionInput.safeParse(raw);
      if (!input.success) {
        sendError(res, 422, "VALIDATION_ERROR", "Paket tidak valid.");
        return true;
      }
      const { data, error } = await identity.supabase.rpc("switch_to_free", {
        p_business_id: businessId,
      });
      if (error) {
        sendRpcError(res, error);
        return true;
      }
      sendJson(res, 200, { data });
      return true;
    }
    return false;
  }

  // /api/v1/businesses/:businessId/subscription/simulate
  if (rest[0] === "subscription" && rest[1] === "simulate" && rest.length === 2 && method === "POST") {
    if (!config.subscriptionPreviewEnabled) {
      sendError(res, 403, "SIMULATION_DISABLED", "Simulasi pembayaran dinonaktifkan pada lingkungan ini.");
      return true;
    }
    const identity = await authorizeBusiness(config, req, res, businessId);
    if (!identity) return true;
    const raw = await readPrivateJson(req, res);
    if (raw === undefined) return true;
    const input = simulateSubscriptionInput.safeParse(raw);
    if (!input.success) {
      sendError(res, 422, "VALIDATION_ERROR", "Permintaan simulasi tidak valid.");
      return true;
    }
    const service = createServiceClient(config);
    if (!service) {
      sendError(res, 500, "INTERNAL_ERROR", "Konfigurasi Supabase server belum lengkap.");
      return true;
    }
    const { data, error } = await service.rpc("simulate_subscription", {
      p_business_id: businessId,
      p_plan_id: input.data.planId,
      p_outcome: input.data.outcome,
      p_reference: input.data.reference,
      p_method: input.data.method,
      p_actor_id: identity.userId,
    });
    if (error) {
      sendRpcError(res, error);
      return true;
    }
    sendJson(res, 200, { data });
    return true;
  }

  // /api/v1/businesses/:businessId/subscription/transactions
  if (rest[0] === "subscription" && rest[1] === "transactions" && rest.length === 2 && method === "GET") {
    const identity = await authorizeBusiness(config, req, res, businessId);
    if (!identity) return true;
    const { data, error } = await identity.supabase
      .from("subscription_transactions")
      .select("id,plan_id,reference,status,amount,method,created_at")
      .eq("business_id", businessId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      sendRpcError(res, error);
      return true;
    }
    sendJson(res, 200, { data: data ?? [] });
    return true;
  }

  return false;
}

export async function handleAdminRoute(
  config: M03Config,
  req: IncomingMessage,
  res: ServerResponse,
  rest: string[],
  searchParams: URLSearchParams,
): Promise<boolean> {
  const method = req.method ?? "GET";

  // /api/v1/admin/overview & /api/v1/admin/businesses
  if ((rest[0] === "overview" || rest[0] === "businesses") && rest.length === 1 && method === "GET") {
    const identity = await authorizeAdmin(config, req, res);
    if (!identity) return true;
    const { data, error } = await identity.supabase.rpc("admin_overview");
    if (error) {
      sendRpcError(res, error);
      return true;
    }
    sendJson(res, 200, { data });
    return true;
  }

  // /api/v1/admin/businesses/:businessId
  if (rest[0] === "businesses" && rest.length === 2 && method === "PATCH") {
    const businessId = rest[1] ?? "";
    if (!uuidSchema.safeParse(businessId).success) {
      sendError(res, 422, "VALIDATION_ERROR", "ID bisnis tidak valid.");
      return true;
    }
    const identity = await authorizeAdmin(config, req, res);
    if (!identity) return true;
    const raw = await readPrivateJson(req, res);
    if (raw === undefined) return true;
    const input = adminBusinessStatusInput.safeParse(raw);
    if (!input.success) {
      sendError(res, 422, "VALIDATION_ERROR", "Status bisnis tidak valid.");
      return true;
    }
    const { data, error } = await identity.supabase.rpc("admin_set_business_status", {
      p_business_id: businessId,
      p_status: input.data.status,
    });
    if (error) {
      sendRpcError(res, error);
      return true;
    }
    sendJson(res, 200, { data });
    return true;
  }

  // /api/v1/admin/access-points
  if (rest[0] === "access-points" && rest.length === 1 && method === "GET") {
    const identity = await authorizeAdmin(config, req, res);
    if (!identity) return true;
    const { data, error } = await identity.supabase
      .from("access_points")
      .select("id,business_id,label,visit_type,active,created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) {
      sendRpcError(res, error);
      return true;
    }
    sendJson(res, 200, { data: data ?? [] });
    return true;
  }

  // /api/v1/admin/access-points/:pointId
  if (rest[0] === "access-points" && rest.length === 2 && method === "PATCH") {
    const pointId = rest[1] ?? "";
    if (!uuidSchema.safeParse(pointId).success) {
      sendError(res, 422, "VALIDATION_ERROR", "ID titik akses tidak valid.");
      return true;
    }
    const identity = await authorizeAdmin(config, req, res);
    if (!identity) return true;
    const { error } = await identity.supabase.rpc("admin_disable_access_point", {
      p_access_point_id: pointId,
    });
    if (error) {
      sendRpcError(res, error);
      return true;
    }
    sendJson(res, 200, { data: { id: pointId, active: false } });
    return true;
  }

  // /api/v1/admin/subscriptions
  if (rest[0] === "subscriptions" && rest.length === 1 && method === "GET") {
    const identity = await authorizeAdmin(config, req, res);
    if (!identity) return true;
    const businessId = searchParams.get("businessId");
    if (businessId && !uuidSchema.safeParse(businessId).success) {
      sendError(res, 422, "VALIDATION_ERROR", "ID bisnis tidak valid.");
      return true;
    }

    let subsQuery = identity.supabase
      .from("business_subscriptions")
      .select("id,business_id,plan_id,status,activated_at,expires_at")
      .order("activated_at", { ascending: false })
      .limit(100);
    let txQuery = identity.supabase
      .from("subscription_transactions")
      .select("id,business_id,plan_id,amount,method,status,reference,created_at")
      .order("created_at", { ascending: false })
      .limit(100);

    if (businessId) {
      subsQuery = subsQuery.eq("business_id", businessId);
      txQuery = txQuery.eq("business_id", businessId);
    }

    const [subs, txs] = await Promise.all([subsQuery, txQuery]);
    if (subs.error || txs.error) {
      sendRpcError(res, subs.error ?? txs.error ?? {});
      return true;
    }
    sendJson(res, 200, {
      data: {
        subscriptions: subs.data ?? [],
        transactions: txs.data ?? [],
      },
    });
    return true;
  }

  return false;
}
