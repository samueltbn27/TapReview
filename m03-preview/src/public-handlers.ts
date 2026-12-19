import { createHmac } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";
import {
  PUBLIC_LIMIT_WINDOW_SECONDS,
  PUBLIC_RATE_LIMITS,
  type M03Config,
} from "./config.js";
import {
  accessPointResponse,
  apiErrorResponse,
  businessLogoUrl,
  feedbackPayload,
  feedbackResponse,
  googleReviewLink,
  MAX_PUBLIC_BODY_BYTES,
} from "./contract.js";
import { readBoundedJson, sendError, sendJson } from "./http.js";
import { createServiceClient } from "./supabase.js";

type PublicOperation = keyof typeof PUBLIC_RATE_LIMITS;
const rpcStatusSchema = z.object({ status: z.number().int() });

function hashBucket(secretKey: string, bucket: string): string {
  return createHmac("sha256", secretKey).update(bucket).digest("hex");
}

function unavailable(res: ServerResponse): void {
  sendError(res, 404, "NOT_FOUND", "Tautan umpan balik tidak tersedia.");
}

function serviceUnavailable(res: ServerResponse): void {
  sendError(res, 500, "INTERNAL_ERROR", "Layanan umpan balik sementara tidak tersedia.");
}

async function checkPublicLimit(
  config: M03Config,
  operation: PublicOperation,
  token?: string,
): Promise<boolean | "error"> {
  const db = createServiceClient(config);
  if (!db) return "error";
  const scope = token === undefined ? "all" : `point:${token}`;
  const limit = PUBLIC_RATE_LIMITS[operation][token === undefined ? "total" : "point"];
  const { data, error } = await db.rpc("consume_feedback_limit", {
    p_bucket: hashBucket(config.supabaseSecretKey, `public-feedback:${operation}:${scope}`),
    p_limit: limit,
    p_window_seconds: PUBLIC_LIMIT_WINDOW_SECONDS,
  });
  if (error || typeof data !== "boolean") return "error";
  return data;
}

function sendRpcFailure(res: ServerResponse, status: number, raw: unknown): void {
  if (status === 404) {
    unavailable(res);
    return;
  }
  if (status !== 409 && status !== 422) {
    serviceUnavailable(res);
    return;
  }
  const parsed = apiErrorResponse.safeParse(raw);
  if (!parsed.success) {
    serviceUnavailable(res);
    return;
  }
  sendJson(res, status, parsed.data);
}

export async function handleHealth(config: M03Config, res: ServerResponse): Promise<void> {
  const db = createServiceClient(config);
  if (!db) {
    sendError(
      res,
      503,
      "CONFIG_MISSING",
      "Kredensial Supabase (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY) belum dikonfigurasi.",
    );
    return;
  }

  const { data, error } = await db.rpc("public_plan_catalog");
  if (error || !Array.isArray(data)) {
    sendError(
      res,
      503,
      "DATABASE_UNREACHABLE",
      "Koneksi ke database Supabase gagal atau migrasi M03 belum diterapkan.",
    );
    return;
  }

  sendJson(res, 200, {
    data: {
      status: "ok",
      service: "tapreview-m03-preview",
      supabaseConnected: true,
      plansCount: data.length,
    },
  });
}

export async function handlePublicPlans(config: M03Config, res: ServerResponse): Promise<void> {
  const db = createServiceClient(config);
  if (!db) {
    sendError(res, 500, "INTERNAL_ERROR", "Katalog paket belum dapat dimuat.");
    return;
  }

  const { data, error } = await db.rpc("public_plan_catalog");
  if (error || !Array.isArray(data)) {
    sendError(res, 500, "INTERNAL_ERROR", "Katalog paket belum dapat dimuat.");
    return;
  }

  sendJson(res, 200, { data });
}

export async function handleResolveAccessPoint(
  config: M03Config,
  token: string,
  res: ServerResponse,
): Promise<void> {
  if (!token || token.length > 256) {
    unavailable(res);
    return;
  }

  const db = createServiceClient(config);
  if (!db) {
    serviceUnavailable(res);
    return;
  }

  const globalAllowed = await checkPublicLimit(config, "resolve");
  if (globalAllowed === "error") {
    serviceUnavailable(res);
    return;
  }
  if (!globalAllowed) {
    sendError(res, 429, "RATE_LIMITED", "Terlalu banyak permintaan. Coba lagi sebentar.", {
      headers: { "Retry-After": String(PUBLIC_LIMIT_WINDOW_SECONDS) },
    });
    return;
  }

  const pointAllowed = await checkPublicLimit(config, "resolve", token);
  if (pointAllowed === "error") {
    serviceUnavailable(res);
    return;
  }
  if (!pointAllowed) {
    sendError(res, 429, "RATE_LIMITED", "Terlalu banyak permintaan. Coba lagi sebentar.", {
      headers: { "Retry-After": String(PUBLIC_LIMIT_WINDOW_SECONDS) },
    });
    return;
  }

  const { data, error } = await db.rpc("resolve_access_point", { p_token: token });
  const reply = rpcStatusSchema.safeParse(data);
  if (error || !reply.success) {
    serviceUnavailable(res);
    return;
  }
  if (reply.data.status !== 200) {
    sendRpcFailure(res, reply.data.status, data);
    return;
  }

  const parsed = accessPointResponse.safeParse(data);
  if (!parsed.success) {
    serviceUnavailable(res);
    return;
  }

  const { business, accessPoint, aspects, menus } = parsed.data.data;
  const logoUrl = businessLogoUrl(business.logoUrl);

  sendJson(res, 200, {
    data: {
      business: {
        name: business.name,
        googleReviewUrl: googleReviewLink(business.googleReviewUrl) ?? null,
        ...(logoUrl ? { logoUrl } : {}),
      },
      accessPoint,
      aspects,
      menus,
    },
  });
}

export async function handleSubmitFeedback(
  config: M03Config,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const db = createServiceClient(config);
  if (!db) {
    serviceUnavailable(res);
    return;
  }

  const globalAllowed = await checkPublicLimit(config, "submit");
  if (globalAllowed === "error") {
    serviceUnavailable(res);
    return;
  }
  if (!globalAllowed) {
    sendError(res, 429, "RATE_LIMITED", "Terlalu banyak permintaan. Coba lagi sebentar.", {
      headers: { "Retry-After": String(PUBLIC_LIMIT_WINDOW_SECONDS) },
    });
    return;
  }

  const body = await readBoundedJson(req, MAX_PUBLIC_BODY_BYTES);
  if (body.kind === "too-large") {
    sendError(res, 413, "BODY_TOO_LARGE", "Ukuran kiriman terlalu besar.");
    return;
  }
  if (body.kind !== "ok") {
    sendError(res, 422, "VALIDATION_ERROR", "Periksa isian umpan balik.");
    return;
  }

  const parsed = feedbackPayload.safeParse(body.data);
  if (!parsed.success) {
    sendError(res, 422, "VALIDATION_ERROR", "Periksa isian umpan balik.");
    return;
  }

  const pointAllowed = await checkPublicLimit(config, "submit", parsed.data.accessToken);
  if (pointAllowed === "error") {
    serviceUnavailable(res);
    return;
  }
  if (!pointAllowed) {
    sendError(res, 429, "RATE_LIMITED", "Terlalu banyak permintaan. Coba lagi sebentar.", {
      headers: { "Retry-After": String(PUBLIC_LIMIT_WINDOW_SECONDS) },
    });
    return;
  }

  const { data, error } = await db.rpc("submit_feedback", { p_payload: parsed.data });
  const reply = rpcStatusSchema.safeParse(data);
  if (error || !reply.success) {
    serviceUnavailable(res);
    return;
  }

  const { status } = reply.data;
  if (status !== 200 && status !== 201) {
    sendRpcFailure(res, status, data);
    return;
  }

  const receipt = feedbackResponse.safeParse(data);
  if (!receipt.success) {
    serviceUnavailable(res);
    return;
  }

  sendJson(res, status, receipt.data);
}
