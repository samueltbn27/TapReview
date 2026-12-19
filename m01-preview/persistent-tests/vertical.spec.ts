import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { accessPointResponse, feedbackResponse } from "../lib/customer/contract";
import { createUser, onboard, origin, payloadFor, service, sql, syntheticIdentity, userClient } from "./helpers";

const feedback = "/api/v1/public/feedback";
const resolve = (token: string) => `/api/v1/public/access-points/${encodeURIComponent(token)}`;

test("T-02/T-05/T-06/T-08/T-12 · merchant dan pelanggan menyelesaikan alur Free di browser", async ({ page, browser }) => {
  const merchant = syntheticIdentity();
  await page.goto("/dashboard/feedback");
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/register");
  await page.getByLabel("Nama bisnis").fill("Kedai E2E Gate 03");
  await page.getByLabel("Email").fill(merchant.email);
  await page.getByLabel("Kata sandi").fill(merchant.password);
  await page.getByRole("button", { name: "Daftar", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText(/Free/).first()).toBeVisible();
  await page.reload();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/dashboard/);
  await page.goto("/dashboard/menu");
  await page.getByLabel("Nama menu").fill("Kopi Uji Persisten");
  await page.getByLabel("Kategori").fill("Minuman");
  await page.getByRole("button", { name: "Tambah menu" }).click();
  await expect(page.getByText("Kopi Uji Persisten", { exact: true })).toBeVisible();
  await page.goto("/dashboard/access-points");
  await page.getByLabel("Label titik akses").fill("Meja E2E");
  await page.getByLabel("Tipe kunjungan").selectOption("dine_in");
  await page.getByRole("button", { name: "Buat titik akses" }).click();
  const link = page.getByRole("link", { name: "Buka formulir Meja E2E" });
  await expect(link).toBeVisible();
  const formPath = await link.getAttribute("href");
  const guest = await browser.newPage({ baseURL: origin, viewport: { width: 390, height: 844 } });
  await guest.goto(formPath!);
  await expect(guest.getByRole("group")).toHaveCount(6);
  for (const field of await guest.getByRole("group").all()) {
    await field.getByRole("radio", { name: /^5 bintang/ }).check();
  }
  await guest.getByRole("button", { name: "Lanjutkan" }).click();
  await guest.getByRole("checkbox", { name: /Kopi Uji Persisten/ }).check();
  await guest.getByRole("group", { name: "Rating Kopi Uji Persisten" })
    .getByRole("radio", { name: /^5 bintang/ }).check();
  await guest.getByRole("button", { name: "Lanjutkan" }).click();
  const comment = `Bukti kiriman browser ${randomUUID()}`;
  await guest.getByRole("textbox", { name: /Kritik dan saran/ }).fill(comment);
  const incoming = guest.waitForResponse((response) => response.url().endsWith(feedback));
  await guest.getByRole("button", { name: "Kirim umpan balik" }).click();
  const saved = await incoming;
  expect(saved.status()).toBe(201);
  const { data: receipt } = feedbackResponse.parse(await saved.json());
  await expect(guest.getByRole("heading", { name: "Terima kasih!" })).toBeVisible();
  await guest.screenshot({ path: "evidence/gate03/receipt-390.png", animations: "disabled" });
  await page.goto("/dashboard/feedback");
  await expect(page.getByText(comment, { exact: true })).toBeVisible();
  await page.screenshot({ path: "evidence/gate03/merchant-inbox.png", animations: "disabled" });
  expect(sql(`select count(*) from public.feedbacks where id = '${receipt.feedbackId}';`)).toBe("1");
  expect(sql(`select count(*) from public.feedback_menu_ratings where feedback_id = '${receipt.feedbackId}';`)).toBe("1");
  await page.getByRole("button", { name: "Keluar" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel("Email").fill(merchant.email);
  await page.getByLabel("Kata sandi").fill(merchant.password);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await page.goto("/dashboard/feedback");
  await expect(page.getByText(comment, { exact: true })).toBeVisible();
  await guest.close();
});

test("T-03/T-04/T-05/T-07/T-09–11/T-19/T-22 · isolasi, concurrency, receipt dan status titik", async ({ request, page }) => {
  const a = await createUser();
  const b = await createUser();
  const nameA = `Gate 03 A ${randomUUID().slice(0, 8)}`;
  const nameB = `Gate 03 B ${randomUUID().slice(0, 8)}`;
  const [businessA, businessB] = await Promise.all([onboard(a.client, nameA), onboard(b.client, nameB)]);
  expect(await onboard(a.client, nameA)).toBe(businessA);
  const otherTenant = `/api/v1/businesses/${businessB}`;
  expect((await request.get(`${otherTenant}/feedback`)).status()).toBe(401);
  await page.goto("/login");
  await page.getByLabel("Email").fill(a.identity.email);
  await page.getByLabel("Kata sandi").fill(a.identity.password);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  expect((await page.request.get(`${otherTenant}/feedback`)).status()).toBe(403);
  expect((await page.request.post(`${otherTenant}/menus`, { data: { name: "Ditolak" } })).status()).toBe(403);
  expect((await page.request.get("/api/v1/admin/overview")).status()).toBe(403);
  const own = await a.client.from("businesses").select("id");
  expect(own.data).toEqual([{ id: businessA }]);
  expect((await a.client.from("businesses").select("id").eq("id", businessB)).data).toEqual([]);
  expect((await userClient().from("feedbacks").select("id")).error).not.toBeNull();
  expect((await a.client.rpc("create_menu", { p_business_id: businessB, p_name: "Ditolak" })).error?.code).toBe("PT403");
  expect((await a.client.from("profiles").update({ role: "super_admin" }).eq("id", a.id)).error).not.toBeNull();
  expect((await a.client.rpc("admin_overview")).error?.code).toBe("PT403");
  expect((await userClient().rpc("consume_feedback_limit", {
    p_bucket: "1".repeat(64), p_limit: 1, p_window_seconds: 60,
  })).error).not.toBeNull();

  const menuA = await a.client.rpc("create_menu", { p_business_id: businessA, p_name: "Kopi A" });
  const menuB = await b.client.rpc("create_menu", { p_business_id: businessB, p_name: "Teh B" });
  expect(menuA.error).toBeNull();
  expect(menuB.error).toBeNull();
  const points = await Promise.all([1, 2].map((i) => a.client.rpc("create_access_point", {
    p_business_id: businessA, p_label: `Meja ${i}`, p_visit_type: "dine_in",
  })));
  expect(points.filter((result) => !result.error)).toHaveLength(1);
  expect(points.filter((result) => result.error?.code === "PT409")).toHaveLength(1);
  const point = points.find((result) => !result.error)!.data;
  const other = await b.client.rpc("create_access_point", {
    p_business_id: businessB, p_label: "Konter B", p_visit_type: "takeaway",
  });
  expect(other.error).toBeNull();
  const dine = await request.get(resolve(point.token));
  const away = await request.get(resolve(other.data.token));
  expect(dine.status()).toBe(200);
  expect(away.status()).toBe(200);
  expect(dine.headers()["cache-control"]).toContain("no-store");
  const { data: dineForm } = accessPointResponse.parse(await dine.json());
  const { data: awayForm } = accessPointResponse.parse(await away.json());
  expect(dineForm).toMatchObject({ business: { googleReviewUrl: null }, accessPoint: { visitType: "dine_in" } });
  expect(dineForm.menus.map(({ id }) => id)).toEqual([menuA.data.id]);
  expect(awayForm.accessPoint.visitType).toBe("takeaway");
  expect(awayForm.aspects.map(({ label }) => label)).toContain("Kemasan");
  expect(awayForm.menus.map(({ id }) => id)).toEqual([menuB.data.id]);
  expect((await request.get(resolve(randomUUID()))).status()).toBe(404);

  const payload = payloadFor(dineForm, point.token, 5);
  const invalid = { ...payload, submissionKey: randomUUID(), menuRatings: [{ menuId: menuB.data.id, rating: 5 }] };
  expect((await request.post(feedback, { data: invalid })).status()).toBe(422);
  expect(sql(`select count(*) from public.feedbacks where submission_key = '${invalid.submissionKey}';`)).toBe("0");
  const responses = await Promise.all([request.post(feedback, { data: payload }), request.post(feedback, { data: payload })]);
  expect(responses.map((response) => response.status()).sort()).toEqual([200, 201]);
  const receipts = await Promise.all(responses.map(async (response) => feedbackResponse.parse(await response.json()).data));
  expect(receipts[0]).toEqual(receipts[1]);
  const id = receipts[0].feedbackId;
  expect((await request.post(feedback, { data: { ...payload, overallRating: 1 } })).status()).toBe(409);
  expect(sql(`select count(*) from public.feedbacks where id = '${id}';`)).toBe("1");
  expect(sql(`select count(*) from public.feedback_aspect_ratings where feedback_id = '${id}';`)).toBe("5");
  expect(sql(`select menu_name_snapshot from public.feedback_menu_ratings where feedback_id = '${id}';`)).toBe("Kopi A");
  expect((await b.client.from("feedbacks").select("id").eq("id", id)).data).toEqual([]);
  expect((await a.client.rpc("set_feedback_status", { p_business_id: businessA, p_feedback_id: id, p_status: "reviewed" })).error).toBeNull();
  expect((await b.client.rpc("set_feedback_status", { p_business_id: businessA, p_feedback_id: id, p_status: "resolved" })).error?.code).toBe("PT403");

  await a.client.rpc("set_access_point_active", { p_business_id: businessA, p_access_point_id: point.id, p_active: false });
  expect((await request.get(resolve(point.token))).status()).toBe(404);
  expect((await request.post(feedback, { data: payload })).status()).toBe(404);
  const admin = await createUser();
  sql(`insert into public.profiles (id, display_name, role) values ('${admin.id}', 'Admin Uji', 'super_admin')
    on conflict (id) do update set role = 'super_admin';`);
  const overview = await admin.client.rpc("admin_overview");
  expect(overview.error).toBeNull();
  expect(overview.data).toContainEqual(expect.objectContaining({ id: businessA, feedbackCount: 1 }));
  await page.getByRole("button", { name: "Keluar" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel("Email").fill(admin.identity.email);
  await page.getByLabel("Kata sandi").fill(admin.identity.password);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Pantauan admin" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: nameA, exact: true })).toBeVisible();
  expect((await page.request.get("/api/v1/admin/overview")).status()).toBe(200);
  expect((await admin.client.rpc("admin_set_business_status", { p_business_id: businessB, p_status: "suspended" })).error).toBeNull();
  expect((await request.get(resolve(other.data.token))).status()).toBe(404);
  expect((await request.post(feedback, { data: payloadFor(awayForm, other.data.token, 1) })).status()).toBe(404);
  const bucket = randomUUID().replaceAll("-", "").repeat(2);
  const limit = await Promise.all([1, 2].map(() => service().rpc("consume_feedback_limit", {
    p_bucket: bucket, p_limit: 1, p_window_seconds: 60,
  })));
  expect(limit.map((result) => result.data).sort()).toEqual([false, true]);
});
