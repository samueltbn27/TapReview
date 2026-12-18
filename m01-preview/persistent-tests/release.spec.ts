import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { accessPointResponse } from "../lib/customer/contract";
import { createUser, onboard, origin, service, sql } from "./helpers";
import { signIn } from "./journey-helpers";

test("T-02–04/T-22 · batas input, auth, akses per tenant, cache dan header", async ({ page, request }) => {
  const owner = await createUser();
  const other = await createUser();
  const owned = await onboard(owner.client, "Kedai Release A");
  const foreign = await onboard(other.client, "Kedai Release B");
  const base = `/api/v1/businesses/${owned}`;
  const elsewhere = `/api/v1/businesses/${foreign}`;
  const outside = (await request.get("/admin", { maxRedirects: 0 }));
  expect(outside.status()).toBe(307);
  expect(outside.headers()["location"]).toContain("/login");
  expect(outside.headers()["cache-control"]).toContain("no-store");
  expect((await request.get(`${base}/feedback`)).status()).toBe(401);

  await signIn(page, owner.identity);
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Dashboard bisnis" })).toBeVisible();
  expect((await page.request.get(elsewhere)).status()).toBe(403);
  expect((await page.request.get("/api/v1/admin/overview")).status()).toBe(403);

  const denied = await page.request.patch(base, {
    headers: { origin: "https://outside.example", "sec-fetch-site": "cross-site" },
    data: { name: "Kedai Release X", category: "", logoUrl: "", googleReviewUrl: "" },
  });
  expect(denied.status()).toBe(403);

  const privateBody = await page.request.patch(base, { data: { name: "x".repeat(17_000) } });
  expect(privateBody.status()).toBe(413);
  expect(await privateBody.json()).toEqual({ error: { code: "BODY_TOO_LARGE", message: "Ukuran kiriman terlalu besar." } });
  const publicBody = await request.post("/api/v1/public/feedback", { data: { comment: "x".repeat(66_000) } });
  expect(publicBody.status()).toBe(413);

  expect((await page.request.patch(base, { data: {
    name: "Kedai Release A", category: "", logoUrl: "", googleReviewUrl: "", role: "super_admin",
  } })).status()).toBe(422);
  const profile = await owner.client.from("profiles").select("role").eq("id", owner.id).single();
  expect(profile.data?.role).toBe("business_owner");

  const home = await page.request.get("/");
  expect(home.headers()["x-content-type-options"]).toBe("nosniff");
  expect(home.headers()["x-frame-options"]).toBe("DENY");
  expect(home.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(home.headers()["referrer-policy"]).toBe("no-referrer");
  expect(home.headers()["x-powered-by"]).toBeUndefined();
  const cookies = (await page.context().cookies()).filter(({ name }) => name.startsWith("sb-"));
  expect(cookies.length).toBeGreaterThan(0);
  expect(cookies.every((cookie) => cookie.httpOnly && cookie.sameSite === "Lax" && cookie.path === "/")).toBe(true);
  await page.context().addCookies(cookies.map(({ name, domain, path, httpOnly, sameSite, secure }) =>
    ({ name, domain, path, httpOnly, sameSite, secure, value: "", expires: 1 })));
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
  expect((await page.request.get(`${base}/feedback`)).status()).toBe(401);
});

test("BE-01/03/04 · katalog migrasi, RLS, grants dan relasi tenant", async () => {
  const state = JSON.parse(sql(`
    select jsonb_build_object(
      'versions', (select jsonb_agg(version order by version) from supabase_migrations.schema_migrations),
      'plans', (select jsonb_agg(jsonb_build_array(id, monthly_price, access_point_limit) order by access_point_limit) from public.plans),
      'rls', (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and c.relrowsecurity),
      'tenantReferences', (select count(*) from pg_constraint where conrelid in ('public.feedbacks'::regclass,'public.feedback_aspect_ratings'::regclass,'public.feedback_menu_ratings'::regclass) and contype='f' and array_length(conkey, 1)>1),
      'activeSubscriptionIndex', (select count(*) from pg_index where indrelid='public.business_subscriptions'::regclass and indisunique and indpred is not null),
      'anonFeedbackSelect', has_column_privilege('anon', 'public.feedbacks', 'id', 'SELECT'),
      'anonResolver', has_function_privilege('anon', 'public.resolve_access_point(text)', 'EXECUTE'),
      'ownerResolver', has_function_privilege('authenticated', 'public.resolve_access_point(text)', 'EXECUTE'),
      'ownerSimulation', has_function_privilege('authenticated', 'public.simulate_subscription(uuid,text,text,uuid,text,uuid)', 'EXECUTE'),
      'serviceSimulation', has_function_privilege('service_role', 'public.simulate_subscription(uuid,text,text,uuid,text,uuid)', 'EXECUTE'),
      'ownerRoleUpdate', has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE'),
      'ownerScoreUpdate', has_column_privilege('authenticated', 'public.feedbacks', 'overall_rating', 'UPDATE')
    );`));
  expect(state).toEqual({
    versions: ["20261218000100", "20261218000200", "20261218000300", "20261218000400"],
    plans: [["free", 0, 1], ["pro", 29000, 10], ["business", 79000, 30]],
    rls: 12, tenantReferences: 5, activeSubscriptionIndex: 1,
    anonFeedbackSelect: false, anonResolver: false, ownerResolver: false, ownerSimulation: false,
    serviceSimulation: true, ownerRoleUpdate: false, ownerScoreUpdate: false,
  });
  await writeFile("evidence/gate06/database-verification.json", JSON.stringify(state, null, 2) + "\n");
});

test("ADM-05/06/08 · decode SVG dan PNG untuk origin HTTPS kanonis", async ({ page, request }) => {
  const owner = await createUser();
  const business = await onboard(owner.client, "Kedai Uji Decoder");
  const { data: point, error } = await owner.client.rpc("create_access_point", {
    p_business_id: business, p_label: "Konter Decoder", p_visit_type: "takeaway",
  });
  expect(error).toBeNull();
  const canonical = "https://tapreview-qa.example";
  const app = "http://127.0.0.1:3148";
  const child = spawn(process.execPath, [
    resolve("node_modules/next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "3148",
  ], { env: { ...process.env, TAPREVIEW_SITE_URL: canonical, TAPREVIEW_MOCK: "1", VERCEL_ENV: "production" }, stdio: "ignore" });
  const exited = once(child, "exit");
  const folder = await mkdtemp(join(tmpdir(), "tapreview-qr-"));
  try {
    await expect.poll(async () => child.exitCode === null
      ? (await request.get(`${app}/api/v1/plans`).catch(() => null))?.status()
      : 0, { timeout: 15_000 }).toBe(200);
    expect((await request.get(`${app}/api/v1/public/access-points/demo-dine-in`)).status()).toBe(404);
    expect((await request.post(`${app}/api/v1/businesses/${business}/subscription/simulate`, { data: {} })).status()).toBe(404);
    await signIn(page, owner.identity);
    await expect(page).toHaveURL(/\/dashboard$/);
    const endpoint = `/api/v1/access-points/${point.id}/qr`;
    const png = await page.request.get(`${app}${endpoint}?format=png&download=1`);
    const svg = await page.request.get(`${app}${endpoint}?format=svg`);
    expect(png.status()).toBe(200);
    expect(svg.status()).toBe(200);
    expect(svg.headers()["content-type"]).toContain("image/svg+xml");
    const pngPath = join(folder, "original.png");
    const svgRaster = join(folder, "rendered-svg.png");
    await writeFile(pngPath, await png.body());
    await page.goto(`${app}${endpoint}?format=svg`);
    await page.locator("svg").screenshot({ path: svgRaster, animations: "disabled" });
    const decoded = execFileSync("swift", ["persistent-tests/decode-qr.swift", pngPath, svgRaster], {
      encoding: "utf8", timeout: 40_000,
    }).trim().split("\n");
    expect(decoded).toEqual(Array(2).fill(`${canonical}/f/${point.token}`));
    const lookup = `/api/v1/public/access-points/${new URL(decoded[0]).pathname.split("/").at(-1)}`;
    const response = await request.get(lookup);
    expect(response.status()).toBe(200);
    expect(accessPointResponse.parse(await response.json()).data.accessPoint)
      .toEqual({ label: "Konter Decoder", visitType: "takeaway" });
    expect((await owner.client.rpc("get_entitlements", { p_business_id: business })).data.activePoints).toBe(1);
    await page.goto(`${origin}/dashboard/access-points`);
    await page.getByRole("button", { name: "Tampilkan QR" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.screenshot({ path: "evidence/gate06/qr-software.png", animations: "disabled" });
    expect((await owner.client.rpc("set_access_point_active", { p_business_id: business, p_access_point_id: point.id, p_active: false })).error).toBeNull();
    expect((await request.get(lookup)).status()).toBe(404);
  } finally {
    child.kill("SIGTERM");
    await exited;
    await rm(folder, { force: true, recursive: true });
  }
});

test("T-05/18 · concurrent reactivation and subscription changes preserve quota", async () => {
  const owner = await createUser();
  const business = await onboard(owner.client, "Kedai Kuota Release");
  const simulate = (plan: "pro" | "business") => service().rpc("simulate_subscription", {
    p_business_id: business, p_plan_id: plan, p_outcome: "success", p_reference: randomUUID(),
    p_actor_id: owner.id, p_method: "qris_demo",
  });
  expect((await simulate("pro")).error).toBeNull();
  const pointIds = [];
  for (const label of ["Meja A", "Meja B"]) {
    const { data, error } = await owner.client.rpc("create_access_point", {
      p_business_id: business, p_label: label, p_visit_type: "dine_in",
    });
    expect(error).toBeNull();
    pointIds.push(data.id);
  }
  function setActive(pointId: string, active: boolean) {
    return owner.client.rpc("set_access_point_active", {
      p_business_id: business, p_access_point_id: pointId, p_active: active,
    });
  }
  for (const id of pointIds) expect((await setActive(id, false)).error).toBeNull();
  expect((await owner.client.rpc("switch_to_free", { p_business_id: business })).error).toBeNull();
  const reactivated = await Promise.all(pointIds.map((id) => setActive(id, true)));
  expect(reactivated.map(({ error }) => error?.code ?? "OK").sort()).toEqual(["OK", "PT409"]);
  expect((await owner.client.rpc("get_entitlements", { p_business_id: business })).data)
    .toMatchObject({ planId: "free", activePoints: 1, limit: 1 });

  const paid = await simulate("pro");
  expect(paid.error).toBeNull();
  const [up, down] = await Promise.all([
    simulate("business"),
    owner.client.rpc("switch_to_free", { p_business_id: business }),
  ]);
  expect(up.error).toBeNull();
  expect(down.error).toBeNull();
  const effective = (await owner.client.rpc("get_entitlements", { p_business_id: business })).data;
  expect(["free", "business"]).toContain(effective.planId);
  expect(effective.limit).toBe(effective.planId === "free" ? 1 : 30);
  expect(effective.activePoints).toBe(1);
  const activeSubscriptions = Number(sql(`select count(*) from public.business_subscriptions where business_id = '${business}' and status = 'active';`));
  expect(activeSubscriptions).toBe(1);
  await writeFile("evidence/gate06/concurrent-entitlement.json", JSON.stringify({
    reactivationResults: reactivated.map(({ error }) => error?.code ?? "OK").sort(),
    effectivePlan: effective.planId,
    limit: effective.limit,
    activePoints: effective.activePoints,
    activeSubscriptions,
  }, null, 2) + "\n");
});
