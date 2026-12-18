import "server-only";
import { createHmac } from "node:crypto";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";
import {
  accessPointResponse, apiErrorResponse, businessLogoUrl, feedbackPayload,
  feedbackResponse, googleReviewLink, MAX_BODY_BYTES,
} from "./contract";

const headers = { "Cache-Control": "no-store" };
const windowSeconds = 60;
const limits = { resolve: { total: 1200, point: 180 }, submit: { total: 600, point: 60 } };
type Operation = keyof typeof limits;
const rpcStatus = z.object({ status: z.number().int() });

function error(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, {
    status, headers: status === 429 ? { ...headers, "Retry-After": String(windowSeconds) } : headers,
  });
}

const unavailable = () => error(404, "NOT_FOUND", "Tautan umpan balik tidak tersedia.");
const databaseUnavailable = () => error(500, "INTERNAL_ERROR", "Layanan umpan balik sementara tidak tersedia.");

function getService() {
  const key = process.env.SUPABASE_SECRET_KEY;
  const db = createServiceClient();
  if (!db || !key) return null;
  return {
    db,
    hashBucket: (bucket: string) => createHmac("sha256", key).update(bucket).digest("hex"),
  };
}

async function checkLimit(
  service: NonNullable<ReturnType<typeof getService>>,
  operation: Operation,
  token?: string,
) {
  const scope = token === undefined ? "all" : `point:${token}`;
  const result = await service.db.rpc("consume_feedback_limit", {
    p_bucket: service.hashBucket(`public-feedback:${operation}:${scope}`),
    p_limit: limits[operation][token === undefined ? "total" : "point"],
    p_window_seconds: windowSeconds,
  });
  if (result.error || typeof result.data !== "boolean") return databaseUnavailable();
  if (!result.data) return error(429, "RATE_LIMITED", "Terlalu banyak permintaan. Coba lagi sebentar.");
}

function failureResponse(status: number, raw: unknown) {
  if (status === 404) return unavailable();
  if (status !== 409 && status !== 422) return databaseUnavailable();
  const parsed = apiErrorResponse.safeParse(raw);
  if (!parsed.success) return databaseUnavailable();
  return Response.json(parsed.data, { status, headers });
}

async function parseBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  const decoder = new TextDecoder();
  let body = "";
  let size = 0;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new RangeError();
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    return feedbackPayload.safeParse(JSON.parse(body + decoder.decode()));
  } finally {
    reader.releaseLock();
  }
}

export async function resolvePersistent(token: string) {
  try {
    if (!token || token.length > 256) return unavailable();
    const service = getService();
    if (!service) return databaseUnavailable();
    const limited = await checkLimit(service, "resolve") ?? await checkLimit(service, "resolve", token);
    if (limited) return limited;
    const { data, error: dbError } = await service.db.rpc("resolve_access_point", { p_token: token });
    const reply = rpcStatus.safeParse(data);
    if (dbError || !reply.success) return databaseUnavailable();
    if (reply.data.status !== 200) return failureResponse(reply.data.status, data);
    const parsed = accessPointResponse.safeParse(data);
    if (!parsed.success) return databaseUnavailable();
    const { business, accessPoint, aspects, menus } = parsed.data.data;
    const logoUrl = businessLogoUrl(business.logoUrl);
    return Response.json({
      data: {
        business: {
          name: business.name,
          googleReviewUrl: googleReviewLink(business.googleReviewUrl) ?? null,
          ...(logoUrl ? { logoUrl } : {}),
        },
        accessPoint, aspects, menus,
      },
    }, { headers });
  } catch {
    return databaseUnavailable();
  }
}

export async function submitPersistent(request: Request) {
  try {
    const service = getService();
    if (!service) return databaseUnavailable();
    const limited = await checkLimit(service, "submit");
    if (limited) return limited;
    let parsed;
    try {
      parsed = await parseBody(request);
    } catch (cause) {
      return cause instanceof RangeError
        ? error(413, "BODY_TOO_LARGE", "Ukuran kiriman terlalu besar.")
        : error(422, "VALIDATION_ERROR", "Periksa isian umpan balik.");
    }
    if (!parsed.success) return error(422, "VALIDATION_ERROR", "Periksa isian umpan balik.");
    const pointLimit = await checkLimit(service, "submit", parsed.data.accessToken);
    if (pointLimit) return pointLimit;
    const { data, error: dbError } = await service.db.rpc("submit_feedback", { p_payload: parsed.data });
    const reply = rpcStatus.safeParse(data);
    if (dbError || !reply.success) return databaseUnavailable();
    const { status } = reply.data;
    if (status !== 200 && status !== 201) return failureResponse(status, data);
    const receipt = feedbackResponse.safeParse(data);
    if (!receipt.success) return databaseUnavailable();
    return Response.json(receipt.data, { status, headers });
  } catch {
    return databaseUnavailable();
  }
}
