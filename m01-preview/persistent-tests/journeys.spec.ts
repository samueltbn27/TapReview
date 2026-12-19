import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { accessPointResponse } from "../lib/customer/contract";
import { createUser, onboard, origin, payloadFor, sql, syntheticIdentity } from "./helpers";
import {
  capture, chooseSimulation, createMenuFromDashboard, createPointFromDashboard, publicFeedback,
  readFromNewApp, recordDatabaseEvidence, resolvePoint, sendGuestFeedback, signIn,
} from "./journey-helpers";

const businesses = "/api/v1/businesses";
const catalog = "/api/v1/plans";
test.use({ actionTimeout: 12_000 });

test("T-01/02/05–15 · landing, merchant baru, dua tipe pelanggan, receipt, inbox dan agregat", async ({ page, browser, request }) => {
  const name = `Kedai Alur ${randomUUID().slice(0, 8)}`;
  const profileName = `${name} Baru`;
  const identity = syntheticIdentity();
  const reviewUrl = "https://search.google.com/local/writereview?placeid=gate05-sintetis";

  await page.goto("/");
  await page.getByRole("link", { name: "Mulai Gratis", exact: true }).first().click();
  await expect(page).toHaveURL(/\/register$/);
  await page.getByLabel("Nama bisnis").fill(name);
  await page.getByLabel("Email").fill(identity.email);
  await page.getByLabel("Kata sandi").fill(identity.password);
  await page.getByRole("button", { name: "Daftar", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText("Belum ada umpan balik pada periode ini.")).toBeVisible();
  await capture(page, "merchant-onboarding-free");
  const businessReport = JSON.parse(sql(`select jsonb_build_object(
    'id', b.id, 'activePlans', count(s.id), 'plan', min(s.plan_id),
    'payments', (select count(*) from public.subscription_transactions where business_id = b.id))
    from public.businesses b join public.business_subscriptions s on s.business_id = b.id and s.status = 'active'
    where b.name = '${name}' group by b.id;`));
  expect(businessReport).toMatchObject({ activePlans: 1, plan: "free", payments: 0 });
  const base = `${businesses}/${businessReport.id}`;

  await page.goto("/dashboard/settings");
  await page.getByLabel("Nama bisnis").fill(profileName);
  await page.getByLabel("Kategori").fill("Coffee shop");
  await page.getByLabel("URL Google Review").fill(reviewUrl);
  await page.getByRole("button", { name: "Simpan profil" }).click();
  await expect(page.getByRole("status")).toHaveText("Perubahan tersimpan.");
  await capture(page, "merchant-profil");
  expect((await (await page.request.get(base)).json()).data)
    .toMatchObject({ name: profileName, category: "Coffee shop", googleReviewUrl: reviewUrl });

  await page.goto("/dashboard/menu");
  for (const menu of ["Kopi Perjalanan", "Roti Perjalanan", "Teh Tanpa Rating"])
    await createMenuFromDashboard(page, menu);
  await capture(page, "merchant-menu");

  const dine = await createPointFromDashboard(page, "Meja Perjalanan", "dine_in");
  await capture(page, "merchant-titik-dine-in");
  const fullFree = await page.request.post(`${base}/access-points`, { data: { label: "Titik kedua Free", visitType: "takeaway" } });
  expect(fullFree.status()).toBe(409);
  expect((await fullFree.json()).error.code).toBe("ACCESS_POINT_LIMIT_REACHED");

  const guest = await browser.newPage({ baseURL: origin, viewport: { width: 390, height: 844 } });
  const first = await sendGuestFeedback(guest, dine, {
    type: "dine_in", overall: 5, aspect: 3, menus: { "Kopi Perjalanan": 4, "Roti Perjalanan": 2 },
    comment: "Masukan dine-in Gate 05", reviewUrl, dropFirstResponse: true,
  });
  await page.goto("/dashboard/feedback");
  await expect(page.getByText("Masukan dine-in Gate 05")).toBeVisible();
  const free = (await (await page.request.get(`${base}/analytics`)).json()).data;
  expect(free).toMatchObject({ count: 1, average: 5, detailed: false, advanced: false, aspects: [], menus: [] });

  await chooseSimulation(page, "Pro", "success");
  await expect(page.getByText("Berhasil · Pro")).toBeVisible();
  const takeaway = await createPointFromDashboard(page, "Konter Perjalanan", "takeaway");
  const second = await sendGuestFeedback(guest, takeaway, {
    type: "takeaway", overall: 1, aspect: 1, menus: { "Kopi Perjalanan": 4, "Roti Perjalanan": 1 }, reviewUrl,
  });
  await guest.close();

  await page.goto("/dashboard/feedback");
  const dineEntry = page.getByRole("listitem").filter({ hasText: "Masukan dine-in Gate 05" });
  await dineEntry.getByText("Lihat detail rating").click();
  await expect(dineEntry.getByText("Kopi Perjalanan · 4/5")).toBeVisible();
  const savedStatus = async () => {
    const response = await page.request.get(`${base}/feedback`);
    expect(response.status()).toBe(200);
    return (await response.json()).data.find(({ id }: { id: string }) => id === first.receipt.feedbackId)?.status;
  };
  await dineEntry.getByLabel("Status tindak lanjut").selectOption("reviewed");
  await dineEntry.getByRole("button", { name: "Simpan status" }).click();
  await expect.poll(savedStatus).toBe("reviewed");
  await expect(dineEntry.getByText("Status tersimpan: Sudah dibaca")).toBeVisible();
  await expect(dineEntry.getByLabel("Status tindak lanjut")).toHaveValue("reviewed");
  await dineEntry.getByLabel("Status tindak lanjut").selectOption("resolved");
  await dineEntry.getByRole("button", { name: "Simpan status" }).click();
  await expect.poll(savedStatus).toBe("resolved");
  await expect(dineEntry.getByText("Status tersimpan: Selesai")).toBeVisible();
  await expect(dineEntry.getByLabel("Status tindak lanjut")).toHaveValue("resolved");
  await capture(page, "merchant-inbox-tindak-lanjut");

  const verified = JSON.parse(sql(`select jsonb_build_object(
    'count', count(*), 'average', avg(f.overall_rating),
    'dineIn', count(*) filter (where visit_type = 'dine_in'),
    'takeaway', count(*) filter (where visit_type = 'takeaway'),
    'menuRatings', (select count(*) from public.feedback_menu_ratings where business_id = '${businessReport.id}'),
    'aspectRatings', (select count(*) from public.feedback_aspect_ratings where business_id = '${businessReport.id}'),
    'firstReceiptRows', count(*) filter (where id = '${first.receipt.feedbackId}' and status = 'resolved' and overall_rating = 5),
    'secondReceiptRows', count(*) filter (where id = '${second.receipt.feedbackId}' and overall_rating = 1 and comment is null))
    from public.feedbacks f where f.business_id = '${businessReport.id}';`));
  expect(verified).toEqual({
    count: 2, average: 3, dineIn: 1, takeaway: 1, menuRatings: 4, aspectRatings: 9,
    firstReceiptRows: 1, secondReceiptRows: 1,
  });
  const metric = (await (await page.request.get(`${base}/analytics`)).json()).data;
  expect(metric).toMatchObject({ count: verified.count, average: verified.average, advanced: false, byVisit: [], byAccessPoint: [] });
  expect(metric.menus).toEqual(expect.arrayContaining([
    expect.objectContaining({ label: "Kopi Perjalanan", count: 2, average: 4 }),
    expect.objectContaining({ label: "Roti Perjalanan", count: 2, average: 1.5 }),
    expect.objectContaining({ label: "Teh Tanpa Rating", count: 0, average: null }),
  ]));
  expect(metric.aspects).toHaveLength(9);
  expect(metric.aspects.map(({ average }: { average: number }) => average).sort())
    .toEqual([1, 1, 1, 1, 3, 3, 3, 3, 3]);
  const menuAggregates = JSON.parse(sql(`select jsonb_agg(to_jsonb(m) order by m.label) from (
    select m.name as label, count(r.menu_id) as count, avg(r.rating) as average
    from public.menus m left join public.feedback_menu_ratings r on r.business_id = m.business_id and r.menu_id = m.id
    where m.business_id = '${businessReport.id}' group by m.id
  ) m;`));
  expect(metric.menus.map(({ label, count, average }: { label: string; count: number; average: number | null }) =>
    ({ label, count, average }))).toEqual(menuAggregates);
  await page.goto("/dashboard/analytics");
  await expect(page.getByRole("heading", { name: "Rating per menu" })).toBeVisible();
  await expect(page.getByText("4 / 5 · 2 penilaian", { exact: true })).toBeVisible();
  await capture(page, "merchant-analitik-pro");

  await page.goto("/dashboard/menu");
  const kopi = page.getByRole("listitem").filter({ hasText: "Kopi Perjalanan" });
  await kopi.getByText("Ubah menu").click();
  await kopi.getByLabel("Nama menu").fill("Kopi Baru Perjalanan");
  await kopi.getByLabel("Tampilkan pada formulir").uncheck();
  await kopi.getByRole("button", { name: "Simpan menu" }).click();
  await expect(page.getByText("Kopi Baru Perjalanan", { exact: true })).toBeVisible();
  const afterArchive = accessPointResponse.parse(await (await request.get(resolvePoint(first.payload.accessToken))).json()).data;
  expect(afterArchive.menus.map(({ name }) => name)).toEqual(["Roti Perjalanan", "Teh Tanpa Rating"]);
  await page.goto("/dashboard/feedback");
  await dineEntry.getByText("Lihat detail rating").click();
  await expect(dineEntry.getByText("Kopi Perjalanan · 4/5")).toBeVisible();

  sql(`update public.feedbacks set created_at = now() - interval '15 days'
    where id in ('${first.receipt.feedbackId}', '${second.receipt.feedbackId}');`);
  await page.goto("/dashboard/analytics");
  await page.getByLabel("Periode").selectOption("7");
  await page.getByRole("button", { name: "Terapkan" }).click();
  await expect(page.getByText("Belum ada umpan balik pada periode ini.")).toBeVisible();
  const empty = (await (await page.request.get(`${base}/analytics?periode=7`)).json()).data;
  expect(empty).toMatchObject({ count: 0, average: null, aspects: [] });
  expect(empty.menus.every(({ count, average }: { count: number; average: number | null }) => !count && average === null)).toBe(true);

  await page.getByRole("button", { name: "Keluar" }).click();
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get(`${base}/feedback`)).status()).toBe(401);
  await signIn(page, identity);
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/dashboard/feedback?tipe=takeaway");
  await expect(page.getByText("Rating 1 dari 5")).toBeVisible();
  await expect(page.getByText("Masukan dine-in Gate 05")).toHaveCount(0);
  recordDatabaseEvidence("feedback-database", {
    source: "PostgreSQL Supabase lokal, tenant sintetis", onboarding: { activePlans: businessReport.activePlans, plan: businessReport.plan, payments: businessReport.payments },
    ...verified, menuAggregates,
    emptyPeriod: { count: empty.count, average: empty.average },
  });
});

test("T-15–18 · Business via simulasi, kuota 30/10/1, downgrade atomik dan histori", async ({ page, request }) => {
  const merchant = await createUser();
  const business = await onboard(merchant.client, `Gate 05 Paket ${randomUUID().slice(0, 8)}`);
  const base = `${businesses}/${business}`;
  const transactions = `${base}/subscription/transactions`;
  const entitlement = async () => (await (await page.request.get(`${base}/subscription`)).json()).data;
  const create = (label: string) => page.request.post(`${base}/access-points`, { data: { label, visitType: "dine_in" } });
  const points = async () => (await (await page.request.get(`${base}/access-points`)).json()).data as
    { id: string; token: string; active: boolean }[];
  const disable = (id: string) => page.request.patch(`${base}/access-points/${id}`, { data: { active: false } });

  await signIn(page, merchant.identity);
  await expect(page).toHaveURL(/\/dashboard$/);
  expect((await (await request.get(catalog)).json()).data.map(({ id, monthlyPrice, accessPointLimit }:
    { id: string; monthlyPrice: number; accessPointLimit: number }) => [id, monthlyPrice, accessPointLimit]))
    .toEqual([["free", 0, 1], ["pro", 29000, 10], ["business", 79000, 30]]);
  expect(await entitlement()).toMatchObject({ planId: "free", limit: 1, expiresAt: null });

  await chooseSimulation(page, "Business", "pending");
  await expect(page.getByText("Menunggu · Business")).toBeVisible();
  const reference = new URL(page.url()).searchParams.get("referensi")!;
  await page.goto("/dashboard/subscription");
  await expect(page.getByRole("heading", { name: "Paket aktif Free" })).toBeVisible();
  await page.getByRole("link", { name: /Business.*Menunggu/ }).click();
  await expect(page).toHaveURL(new RegExp(reference));
  await capture(page, "simulasi-business-menunggu");
  await page.getByRole("button", { name: "Selesaikan simulasi" }).click();
  await expect(page.getByText("Berhasil · Business")).toBeVisible();
  await capture(page, "simulasi-business-berhasil");
  const repeated = await Promise.all([1, 2].map(() => page.request.post(`${base}/subscription/simulate`, {
    data: { planId: "business", outcome: "success", reference, method: "qris_demo" },
  })));
  expect(repeated.map((response) => response.status())).toEqual([200, 200]);
  const [one, two] = await Promise.all(repeated.map((response) => response.json()));
  expect(one.data).toEqual(two.data);
  expect(await entitlement()).toMatchObject({ planId: "business", limit: 30, expiresAt: expect.any(String) });

  const oldest = await create("Titik tertua");
  expect(oldest.status()).toBe(201);
  const firstPoint = (await oldest.json()).data;
  const form = accessPointResponse.parse(await (await request.get(resolvePoint(firstPoint.token))).json()).data;
  expect((await request.post(publicFeedback, { data: payloadFor(form, firstPoint.token, 5) })).status()).toBe(201);
  const advanced = (await (await page.request.get(`${base}/analytics`)).json()).data;
  expect(advanced).toMatchObject({ advanced: true,
    byVisit: [{ id: "dine_in", label: "Makan di tempat", count: 1, average: 5 }],
    byAccessPoint: [{ id: firstPoint.id, label: "Titik tertua", count: 1, average: 5 }],
  });
  await page.goto("/dashboard/analytics");
  await expect(page.getByRole("heading", { name: "Rating per titik akses" })).toBeVisible();
  await capture(page, "merchant-analitik-business");

  for (let offset = 0; offset < 28; offset += 7) {
    const extra = await Promise.all(Array.from({ length: 7 }, (_, i) => create(`Titik Business ${offset + i}`)));
    expect(extra.map((response) => response.status())).toEqual(Array(7).fill(201));
  }
  const businessRace = await Promise.all([1, 2, 3].map((i) => create(`Batas Business ${i}`)));
  expect(businessRace.map((response) => response.status()).sort()).toEqual([201, 409, 409]);
  expect(await entitlement()).toMatchObject({ planId: "business", activePoints: 30 });

  await chooseSimulation(page, "Pro", "success");
  await expect(page.getByRole("alert").filter({ hasText: "Nonaktifkan titik akses" })).toBeVisible();
  expect(await entitlement()).toMatchObject({ planId: "business", activePoints: 30 });
  await capture(page, "downgrade-pro-ditolak");

  const active = (await points()).filter((point) => point.active);
  expect(active).toHaveLength(30);
  for (let offset = 9; offset < active.length; offset += 7) {
    const ids = active.slice(offset, offset + 7);
    const changes = await Promise.all(ids.map(({ id }) => disable(id)));
    expect(changes.map((response) => response.status())).toEqual(ids.map(() => 200));
  }
  await chooseSimulation(page, "Pro", "success");
  await expect(page.getByText("Berhasil · Pro")).toBeVisible();
  const proRace = await Promise.all([1, 2].map((i) => create(`Batas Pro ${i}`)));
  expect(proRace.map((response) => response.status()).sort()).toEqual([201, 409]);
  expect(await entitlement()).toMatchObject({ planId: "pro", limit: 10, activePoints: 10 });

  await page.goto("/subscription/checkout?plan=free");
  await page.getByRole("button", { name: "Beralih ke Free" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Nonaktifkan titik akses" })).toBeVisible();
  for (const point of (await points()).filter(({ active, id }) => active && id !== firstPoint.id))
    expect((await disable(point.id)).status()).toBe(200);
  const paymentCount = (await (await page.request.get(transactions)).json()).data.length;
  await page.getByRole("button", { name: "Beralih ke Free" }).click();
  await expect(page.getByRole("heading", { name: "Paket aktif Free" })).toBeVisible();
  await capture(page, "downgrade-free-berhasil");
  expect(await entitlement()).toMatchObject({ planId: "free", limit: 1, activePoints: 1, expiresAt: null });
  const freeReplay = await page.request.patch(`${base}/subscription`, { data: { planId: "free" } });
  expect(freeReplay.status()).toBe(200);
  expect((await (await page.request.get(transactions)).json()).data).toHaveLength(paymentCount);
  expect((await create("Batas Free")).status()).toBe(409);
  const inactivePoint = (await points()).find(({ active }) => !active)!;
  expect((await page.request.patch(`${base}/access-points/${inactivePoint.id}`, { data: { active: true } })).status()).toBe(409);
  expect((await request.get(resolvePoint(firstPoint.token))).status()).toBe(200);

  const rows = JSON.parse(sql(`select jsonb_build_object(
    'effective', count(*) filter (where s.status = 'active'),
    'activePlan', max(s.plan_id) filter (where s.status = 'active'),
    'history', count(*) filter (where s.status = 'inactive'),
    'paidAmounts', (select jsonb_agg(amount order by amount) from public.subscription_transactions
      where business_id = '${business}' and status = 'success'),
    'timesSwitchedToFree', (select count(*) from public.audit_logs
      where business_id = '${business}' and action = 'subscription.switch_to_free'),
    'feedbackRetained', (select count(*) from public.feedbacks where business_id = '${business}'))
    from public.business_subscriptions s where s.business_id = '${business}';`));
  expect(rows).toEqual({ effective: 1, activePlan: "free", history: 3, paidAmounts: [29000, 79000], timesSwitchedToFree: 1, feedbackRetained: 1 });
  const snapshot = (app: string) => Promise.all(["subscription", "feedback", "subscription/transactions"].map(async (path) => {
    const response = await page.request.get(`${app}${base}/${path}`);
    expect(response.status()).toBe(200);
    return (await response.json()).data;
  }));
  const beforeRestart = await readFromNewApp(page, snapshot);
  const afterRestart = await readFromNewApp(page, snapshot);
  expect(afterRestart).toEqual(beforeRestart);
  expect(afterRestart[0]).toMatchObject({ planId: "free", activePoints: 1 });
  expect(afterRestart[1]).toHaveLength(1);
  expect(afterRestart[2]).toHaveLength(2);
  recordDatabaseEvidence("subscription-database", { source: "PostgreSQL Supabase lokal, tenant sintetis", ...rows,
    businessParallelStatuses: businessRace.map((response) => response.status()).sort(),
    proParallelStatuses: proRace.map((response) => response.status()).sort(), freeLimit: 1,
    restart: { effectivePlan: afterRestart[0].planId, feedbacks: afterRestart[1].length, transactions: afterRestart[2].length } });
});

test("T-03/04/10/11/18/19 · expiry, isolasi tenant dan tindakan admin di browser", async ({ page, browser, request }) => {
  const owner = await createUser();
  const stranger = await createUser();
  const administrator = await createUser();
  const name = `Gate 05 Expiry ${randomUUID().slice(0, 8)}`;
  const business = await onboard(owner.client, name);
  await onboard(stranger.client, "Gate 05 Tenant lain");
  sql(`insert into public.profiles (id, display_name, role) values ('${administrator.id}', 'Admin Gate 05', 'super_admin');`);
  const base = `${businesses}/${business}`;

  await signIn(page, owner.identity);
  await expect(page).toHaveURL(/\/dashboard$/);
  await chooseSimulation(page, "Pro", "success");
  await expect(page.getByText("Berhasil · Pro")).toBeVisible();
  const transactionUrl = page.url();
  const oldest = await createPointFromDashboard(page, `Meja ${name}`, "dine_in");
  const newest = await createPointFromDashboard(page, `Konter ${name}`, "takeaway");
  const savedPoints = (await (await page.request.get(`${base}/access-points`)).json()).data as
    { id: string; token: string; active: boolean }[];
  const [a, b] = savedPoints;
  expect(oldest.pathname.endsWith(a.token)).toBe(true);
  expect(newest.pathname.endsWith(b.token)).toBe(true);
  const resolved = accessPointResponse.parse(await (await request.get(resolvePoint(a.token))).json()).data;
  const feedback = payloadFor(resolved, a.token, 5);
  expect((await request.post(publicFeedback, { data: feedback })).status()).toBe(201);

  const other = await browser.newPage({ baseURL: origin });
  await signIn(other, stranger.identity);
  await expect(other).toHaveURL(/\/dashboard$/);
  expect((await other.request.get(`${base}/analytics`)).status()).toBe(403);
  expect((await other.request.get(`${base}/subscription/transactions`)).status()).toBe(403);
  expect((await other.request.patch(`${base}/subscription`, { data: { planId: "free" } })).status()).toBe(403);
  expect((await stranger.client.rpc("switch_to_free", { p_business_id: business })).error?.code).toBe("PT403");
  expect((await other.request.get(`/api/v1/access-points/${a.id}/qr`)).status()).toBe(404);
  expect((await other.request.get("/api/v1/admin/businesses")).status()).toBe(403);
  await other.goto(transactionUrl);
  await expect(other.getByRole("heading", { name: "Hasil simulasi" })).toHaveCount(0);
  await other.close();

  sql(`update public.business_subscriptions set activated_at = now() - interval '3 days', expires_at = now() - interval '1 day'
    where business_id = '${business}' and plan_id = 'pro' and status = 'active';`);
  expect((await request.get(resolvePoint(b.token))).status()).toBe(404);
  expect((await request.get(resolvePoint(a.token))).status()).toBe(200);
  await page.goto("/dashboard/subscription");
  await expect(page.getByRole("heading", { name: "Paket aktif Free" })).toBeVisible();
  await expect(page.getByText("1 dari 1 titik aktif", { exact: true })).toBeVisible();
  await capture(page, "expiry-kembali-free");

  const admin = await browser.newPage({ baseURL: origin });
  await signIn(admin, administrator.identity);
  await expect(admin.getByRole("heading", { name: "Pantauan admin" })).toBeVisible();
  const monitored = (await (await admin.request.get("/api/v1/admin/overview")).json()).data;
  expect(monitored).toContainEqual(expect.objectContaining({ id: business, planId: "free", activePoints: 1, feedbackCount: 1 }));
  await admin.goto("/admin/subscriptions");
  await admin.getByRole("combobox", { name: /^Bisnis/ }).selectOption(business);
  await admin.getByRole("button", { name: "Terapkan filter" }).click();
  const expired = admin.getByRole("listitem").filter({ hasText: `${name} · Pro · Kedaluwarsa` });
  await expect(expired).toBeVisible();
  const subscriptionHistory = await admin.request.get(`/api/v1/admin/subscriptions?businessId=${business}`);
  expect(subscriptionHistory.status()).toBe(200);
  expect((await subscriptionHistory.json()).data.subscriptions).toEqual(expect.arrayContaining([
    expect.objectContaining({ businessId: business, planId: "pro", status: "expired" }),
    expect.objectContaining({ businessId: business, planId: "free", status: "active" }),
  ]));
  await capture(admin, "admin-langganan-kedaluwarsa");
  await admin.goto("/admin/businesses");
  const businessRow = admin.getByRole("listitem").filter({ has: admin.getByRole("heading", { name, exact: true }) });
  await businessRow.getByText("Ubah status bisnis").click();
  await businessRow.getByLabel("Saya mengonfirmasi penangguhan bisnis.").check();
  await businessRow.getByRole("button", { name: "Tangguhkan bisnis" }).click();
  await expect(businessRow.getByText(/Ditangguhkan/)).toBeVisible();
  await capture(businessRow, "admin-suspend-bisnis");
  expect((await request.get(resolvePoint(a.token))).status()).toBe(404);
  expect((await request.post(publicFeedback, { data: feedback })).status()).toBe(404);
  await businessRow.getByText("Ubah status bisnis").click();
  await businessRow.getByLabel("Saya mengonfirmasi pengaktifan bisnis.").check();
  await businessRow.getByRole("button", { name: "Aktifkan bisnis" }).click();
  await expect(businessRow.getByText(/· Aktif$/)).toBeVisible();
  expect((await request.get(resolvePoint(a.token))).status()).toBe(200);

  await admin.goto("/admin/access-points");
  const pointRow = admin.getByRole("listitem").filter({ has: admin.getByRole("heading", { name: `Meja ${name}`, exact: true }) });
  await expect(pointRow.getByText(/ · Aktif$/)).toBeVisible();
  await pointRow.getByText("Nonaktifkan titik").click();
  await pointRow.getByLabel("Saya mengonfirmasi penonaktifan titik.").check();
  await pointRow.getByRole("button", { name: "Konfirmasi penonaktifan" }).click();
  await expect(admin.getByRole("main").getByRole("status")).toHaveText("Perubahan tersimpan.");
  await expect(pointRow.getByText(/ · Nonaktif$/)).toBeVisible();
  await capture(pointRow, "admin-titik-nonaktif");
  expect((await request.get(resolvePoint(a.token))).status()).toBe(404);
  expect((await request.post(publicFeedback, { data: feedback })).status()).toBe(404);
  await admin.close();
  await page.goto("/dashboard/feedback");
  await expect(page.getByText(feedback.comment!, { exact: true })).toBeVisible();

  const result = JSON.parse(sql(`select jsonb_build_object(
    'activePlan', (select plan_id from public.business_subscriptions where business_id = '${business}' and status = 'active'),
    'expiredPro', (select count(*) from public.business_subscriptions where business_id = '${business}' and plan_id = 'pro' and status = 'expired'),
    'disabledPoints', (select count(*) from public.access_points where business_id = '${business}' and not active),
    'statusAudits', (select count(*) from public.audit_logs where business_id = '${business}' and action = 'business.status_changed'),
    'disableAudits', (select count(*) from public.audit_logs where business_id = '${business}' and action = 'access_point.admin_disabled'),
    'feedbackRetained', (select count(*) from public.feedbacks where business_id = '${business}'));`));
  expect(result).toEqual({ activePlan: "free", expiredPro: 1, disabledPoints: 2, statusAudits: 2, disableAudits: 1, feedbackRetained: 1 });
  recordDatabaseEvidence("expiry-admin-database", { source: "PostgreSQL Supabase lokal, tenant sintetis", ...result });
});

test("T-18 · downgrade Free dan pembuatan titik paralel mengikuti lock yang sama", async ({ page }) => {
  const owner = await createUser();
  const business = await onboard(owner.client, `Gate 05 Paralel ${randomUUID().slice(0, 8)}`);
  const base = `${businesses}/${business}`;
  await signIn(page, owner.identity);
  await expect(page).toHaveURL(/\/dashboard$/);
  await chooseSimulation(page, "Pro", "success");
  await expect(page.getByText("Berhasil · Pro")).toBeVisible();
  await createPointFromDashboard(page, "Titik awal Pro", "dine_in");

  const [downgrade, creation] = await Promise.all([
    page.request.patch(`${base}/subscription`, { data: { planId: "free" } }),
    page.request.post(`${base}/access-points`, { data: { label: "Titik paralel Pro", visitType: "takeaway" } }),
  ]);
  const { data } = await (await page.request.get(`${base}/subscription`)).json();
  if (downgrade.status() === 200) {
    expect(creation.status()).toBe(409);
    expect(data).toMatchObject({ planId: "free", limit: 1, activePoints: 1 });
  } else {
    expect(downgrade.status()).toBe(409);
    expect(creation.status()).toBe(201);
    expect(data).toMatchObject({ planId: "pro", limit: 10, activePoints: 2 });
  }
  recordDatabaseEvidence("downgrade-quota-race", {
    source: "REST TapReview terhadap PostgreSQL Supabase lokal, tenant sintetis",
    downgradeHttp: downgrade.status(), createHttp: creation.status(),
    effectivePlan: data.planId, limit: data.limit, activePoints: data.activePoints,
  });
});
