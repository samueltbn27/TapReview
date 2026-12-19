import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { loadConfig } from "./config.js";
import { sendError } from "./http.js";
import {
  handleHealth,
  handlePublicPlans,
  handleResolveAccessPoint,
  handleSubmitFeedback,
} from "./public-handlers.js";
import {
  handleAdminRoute,
  handleBusinessRoute,
  handleOnboardMerchant,
} from "./private-handlers.js";

const config = loadConfig();

async function route(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = req.method ?? "GET";
  const parsedUrl = new URL(req.url ?? "/", `http://${config.host}:${config.port}`);
  const pathname = parsedUrl.pathname.replace(/\/+$/, "") || "/";
  const segments = pathname.split("/").filter(Boolean);

  // Healthcheck
  if (pathname === "/health" && method === "GET") {
    await handleHealth(config, res);
    return;
  }

  // Public plan catalog
  if (pathname === "/api/v1/plans" && method === "GET") {
    await handlePublicPlans(config, res);
    return;
  }

  // Public customer feedback endpoints (M01)
  if (
    segments.length === 5 &&
    segments[0] === "api" &&
    segments[1] === "v1" &&
    segments[2] === "public" &&
    segments[3] === "access-points" &&
    method === "GET"
  ) {
    const token = decodeURIComponent(segments[4] ?? "");
    await handleResolveAccessPoint(config, token, res);
    return;
  }

  if (pathname === "/api/v1/public/feedback" && method === "POST") {
    await handleSubmitFeedback(config, req, res);
    return;
  }

  // Authenticated merchant onboarding
  if (pathname === "/api/v1/onboarding" && method === "POST") {
    await handleOnboardMerchant(config, req, res);
    return;
  }

  // Authenticated business routes: /api/v1/businesses/:businessId/...
  if (
    segments.length >= 4 &&
    segments[0] === "api" &&
    segments[1] === "v1" &&
    segments[2] === "businesses"
  ) {
    const businessId = segments[3] ?? "";
    const handled = await handleBusinessRoute(
      config,
      req,
      res,
      businessId,
      segments.slice(4),
      parsedUrl.searchParams,
    );
    if (handled) return;
  }

  // Authenticated super admin routes: /api/v1/admin/...
  if (
    segments.length >= 4 &&
    segments[0] === "api" &&
    segments[1] === "v1" &&
    segments[2] === "admin"
  ) {
    const handled = await handleAdminRoute(
      config,
      req,
      res,
      segments.slice(3),
      parsedUrl.searchParams,
    );
    if (handled) return;
  }

  sendError(res, 404, "NOT_FOUND", "Endpoint tidak ditemukan.");
}

const server = createServer((req, res) => {
  route(req, res).catch(() => {
    if (!res.headersSent) {
      sendError(res, 500, "INTERNAL_ERROR", "Terjadi gangguan pada server M03.");
    }
  });
});

server.listen(config.port, config.host, () => {
  console.log(`TapReview M03 API Bridge berjalan di http://${config.host}:${config.port}`);
  console.log(
    `Supabase target: ${config.supabaseUrl ? config.supabaseUrl : "(BELUM DIISI - atur .env)"}`,
  );
});
