import { expect, test } from "@playwright/test";
import { spawn } from "node:child_process";
import { createHmac, randomUUID } from "node:crypto";
import { once } from "node:events";
import { resolve } from "node:path";
import { accessPointResponse, feedbackResponse } from "../lib/customer/contract";
import { createUser, onboard, payloadFor, service, sql } from "./helpers";

const feedbackPath = "/api/v1/public/feedback";
const pointPath = (token: string) => `/api/v1/public/access-points/${token}`;

test("T-08–10/T-12/T-22 · rollback, retry, rate limit dan receipt setelah proses baru", async ({ request, page }) => {
  const merchant = await createUser();
  const business = await onboard(merchant.client, "Gate 03 Durabilitas");
  const reviewLink = "https://search.google.com/local/writereview?placeid=tapreview-gate03";
  sql(`update public.businesses set google_review_url = '${reviewLink}' where id = '${business}';`);
  const menu = await merchant.client.rpc("create_menu", { p_business_id: business, p_name: "Teh Uji" });
  expect(menu.error).toBeNull();
  const point = await merchant.client.rpc("create_access_point", {
    p_business_id: business, p_label: "Konter rollback", p_visit_type: "takeaway",
  });
  expect(point.error).toBeNull();
  const { token } = point.data;
  const form = accessPointResponse.parse(await (await request.get(pointPath(token))).json()).data;
  expect(form.business.googleReviewUrl).toBe(reviewLink);
  const low = payloadFor(form, token, 1);
  const constraint = `gate03_${randomUUID().replaceAll("-", "")}`;
  sql(`alter table public.feedback_menu_ratings add constraint ${constraint} check (menu_id <> '${menu.data.id}') not valid;`);
  try {
    expect((await request.post(feedbackPath, { data: low })).status()).toBe(500);
    for (const table of ["feedbacks", "feedback_aspect_ratings", "feedback_menu_ratings"]) {
      expect(sql(`select count(*) from public.${table} where business_id = '${business}';`)).toBe("0");
    }
  } finally {
    sql(`alter table public.feedback_menu_ratings drop constraint ${constraint};`);
  }
  for (const data of [
    { ...low, overallRating: 0 }, { ...low, overallRating: 6 },
    { ...low, aspectRatings: low.aspectRatings.slice(1) },
    { ...low, comment: "x".repeat(2001) },
  ]) expect((await request.post(feedbackPath, { data })).status()).toBe(422);

  const app = "http://127.0.0.1:3144";
  const sendFromNewProcess = async () => {
    const child = spawn(process.execPath, [
      resolve("node_modules/next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "3144",
    ], { env: { ...process.env, TAPREVIEW_MOCK: "0", TAPREVIEW_SITE_URL: app }, stdio: "ignore" });
    const exited = once(child, "exit");
    try {
      await expect.poll(async () => {
        if (child.exitCode !== null) return 0;
        return (await request.get(`${app}/login`).catch(() => null))?.status();
      }, { timeout: 15_000 }).toBe(200);
      const response = await request.post(`${app}${feedbackPath}`, { data: low });
      return { status: response.status(), receipt: feedbackResponse.parse(await response.json()).data };
    } finally {
      child.kill("SIGTERM");
      await exited;
    }
  };
  const first = await sendFromNewProcess();
  const after = await sendFromNewProcess();
  expect(first.status).toBe(201);
  expect(after).toEqual({ status: 200, receipt: first.receipt });
  expect(sql(`select count(*) from public.feedbacks where id = '${first.receipt.feedbackId}';`)).toBe("1");
  expect(sql(`select count(*) from public.feedback_aspect_ratings where feedback_id = '${first.receipt.feedbackId}';`)).toBe("4");

  for (const rating of [1, 5]) {
    await page.goto(`/f/${token}`);
    await expect(page.getByRole("group")).toHaveCount(5);
    for (const field of await page.getByRole("group").all()) {
      await field.getByRole("radio", { name: new RegExp(`^${rating} bintang`) }).check();
    }
    await page.getByRole("button", { name: "Lanjutkan" }).click();
    await page.getByRole("button", { name: "Lewati menu" }).click();
    await page.getByRole("button", { name: "Kirim umpan balik" }).click();
    await expect(page.getByRole("link", { name: "Buka Google Review" })).toHaveAttribute("href", reviewLink);
  }

  const bucket = createHmac("sha256", process.env.SUPABASE_SECRET_KEY!)
    .update(`public-feedback:submit:point:${token}`).digest("hex");
  sql(`update private.public_feedback_limits set hits = 60, expires_at = now() + interval '1 minute' where bucket = '${bucket}';`);
  const limited = await request.post(feedbackPath, { data: low });
  expect(limited.status()).toBe(429);
  expect(limited.headers()["retry-after"]).toBe("60");
});

test("T-15–18 · simulasi paket dan fallback Free dengan titik aktif tertua", async ({ request }) => {
  const merchant = await createUser();
  const business = await onboard(merchant.client, "Gate 03 Entitlement");
  const entitlement = () => merchant.client.rpc("get_entitlements", { p_business_id: business });
  expect((await entitlement()).data).toMatchObject({ planId: "free", limit: 1 });
  const catalog = await request.get("/api/v1/plans");
  expect(catalog.status()).toBe(200);
  const args = {
    p_business_id: business, p_plan_id: "pro", p_outcome: "pending",
    p_reference: randomUUID(), p_method: "qris_demo", p_actor_id: merchant.id,
  };
  const simulated = (outcome: string) => service().rpc("simulate_subscription", { ...args, p_outcome: outcome });
  expect((await simulated("pending")).data).toMatchObject({ status: "pending" });
  expect((await entitlement()).data).toMatchObject({ planId: "free" });
  const succeeded = await simulated("success");
  expect(succeeded.data).toMatchObject({ status: "success" });
  expect((await simulated("success")).data).toEqual(succeeded.data);
  expect((await simulated("failed")).error?.code).toBe("PT409");
  expect((await entitlement()).data).toMatchObject({ planId: "pro", limit: 10 });
  const point = (label: string) => merchant.client.rpc("create_access_point", {
    p_business_id: business, p_label: label, p_visit_type: "dine_in",
  });
  const oldest = await point("Meja tertua");
  const newest = await point("Meja terbaru");
  expect(oldest.error).toBeNull();
  expect(newest.error).toBeNull();
  sql(`update public.business_subscriptions set activated_at = now() - interval '2 days', expires_at = now() - interval '1 day'
    where business_id = '${business}' and plan_id = 'pro' and status = 'active';`);
  expect((await request.get(pointPath(newest.data.token))).status()).toBe(404);
  expect((await request.get(pointPath(oldest.data.token))).status()).toBe(200);
  expect((await entitlement()).data).toMatchObject({ planId: "free", limit: 1 });
  expect(sql(`select count(*) from public.access_points where business_id = '${business}';`)).toBe("2");
  expect(sql(`select count(*) from public.business_subscriptions where business_id = '${business}' and status = 'expired';`)).toBe("1");
});
