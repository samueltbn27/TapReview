import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import QRCode from "qrcode";
import { accessPointResponse } from "../lib/customer/contract";
import { createUser, onboard, origin, payloadFor, sql } from "./helpers";

const evidence = "evidence/gate04/";
const api = "/api/v1";
const publicPoint = (token: string) => `${api}/public/access-points/${token}`;

async function signIn(page: Page, identity: { email: string; password: string }, path = "/login") {
  await page.goto(path);
  await page.getByLabel("Email").fill(identity.email);
  await page.getByLabel("Kata sandi").fill(identity.password);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
}

test("T-01/T-21 · landing donor, navigasi mobile, katalog Supabase dan CTA", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Kumpulkan feedback pelanggan");
  const plans = await request.get(`${api}/plans`);
  expect(plans.status()).toBe(200);
  expect((await plans.json()).data).toEqual(expect.arrayContaining([
    expect.objectContaining({ id: "free", accessPointLimit: 1 }),
    expect.objectContaining({ id: "pro", accessPointLimit: 10 }),
    expect.objectContaining({ id: "business", accessPointLimit: 30 }),
  ]));
  await expect(page.locator("#harga")).toContainText("Rp29.000");
  await expect(page.getByRole("link", { name: "Pilih Pro", exact: true })).toHaveAttribute("href", "/subscription/checkout?plan=pro");
  await page.getByRole("link", { name: "Lihat Demo", exact: true }).last().click();
  await expect(page).toHaveURL(/#demo$/);
  await page.goto("/");
  await page.screenshot({ path: `${evidence}m04-landing-desktop.png`, animations: "disabled" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.getByRole("button", { name: "Buka menu" }).click();
  await expect(page.getByRole("navigation", { name: "Navigasi utama" })).toBeVisible();
  await page.getByRole("button", { name: "Tutup menu" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.screenshot({ path: `${evidence}m04-landing-mobile.png`, animations: "disabled" });
  await page.goto("/subscription/checkout?plan=pro");
  await expect(page).toHaveURL(/\/login\?plan=pro$/);
  await page.screenshot({ path: `${evidence}m03-login-mobile.png`, animations: "disabled" });
});

test("T-12–17 · profil, histori menu, analitik, dan checkout simulasi pada tenant yang sama", async ({ page, request }) => {
  const merchant = await createUser();
  const business = await onboard(merchant.client, "Gate 04 Konsolidasi");
  const name = `Kedai Gate 04 ${randomUUID().slice(0, 8)}`;
  const url = "https://search.google.com/local/writereview?placeid=gate04-sintetis";
  const base = `${api}/businesses/${business}`;
  await signIn(page, merchant.identity, "/login?plan=pro");
  await expect(page.getByRole("heading", { name: "Konfirmasi paket Pro" })).toBeVisible();
  await page.goto("/dashboard/settings");
  await expect(page.getByLabel("Nama bisnis")).toHaveValue("Gate 04 Konsolidasi");
  await page.getByLabel("Nama bisnis").fill(name);
  await page.getByLabel("URL Google Review").fill(url);
  await page.getByRole("button", { name: "Simpan profil" }).click();
  await expect(page.getByRole("status")).toHaveText("Perubahan tersimpan.");
  await page.screenshot({ path: `${evidence}m02-profil.png`, animations: "disabled" });
  const previous = await merchant.client.rpc("create_menu", { p_business_id: business, p_name: "Kopi Lama" });
  const unused = await merchant.client.rpc("create_menu", { p_business_id: business, p_name: "Teh Belum Dinilai" });
  expect(previous.error).toBeNull();
  expect(unused.error).toBeNull();
  const point = await merchant.client.rpc("create_access_point", {
    p_business_id: business, p_label: "Meja konsolidasi", p_visit_type: "dine_in",
  });
  expect(point.error).toBeNull();

  const { token } = point.data;
  const publicResponse = await request.get(publicPoint(token));
  const { data: form } = accessPointResponse.parse(await publicResponse.json());
  expect(form.business).toMatchObject({ name, googleReviewUrl: url });
  const customer = await page.context().newPage();
  await customer.setViewportSize({ width: 390, height: 844 });
  await customer.goto(`/f/${token}`);
  await expect(customer.getByRole("heading", { name: "Bagaimana pengalaman Anda?" })).toBeVisible();
  await customer.screenshot({ path: `${evidence}m01-form-mobile.png`, animations: "disabled" });
  await customer.close();
  const payload = { ...payloadFor(form, token, 5), comment: "Bukti konsolidasi Gate 04" };
  expect((await request.post(`${api}/public/feedback`, { data: payload })).status()).toBe(201);
  expect((await page.request.patch(`${base}/menus/${previous.data.id}`, {
    data: { name: "Kopi Baru", category: "", active: false },
  })).status()).toBe(200);
  const refreshed = accessPointResponse.parse(await (await request.get(publicPoint(token))).json()).data;
  expect(refreshed.menus.map(({ name }) => name)).toEqual(["Teh Belum Dinilai"]);
  await page.goto("/dashboard/feedback?tipe=dine_in");
  await expect(page.getByText(payload.comment)).toBeVisible();
  await page.getByText("Lihat detail rating").click();
  await expect(page.getByText("Kopi Lama · 5/5")).toBeVisible();
  await page.screenshot({ path: `${evidence}m02-inbox.png`, animations: "disabled" });
  const free = await page.request.get(`${base}/analytics`);
  expect((await free.json()).data).toMatchObject({ count: 1, average: 5, detailed: false, menus: [] });

  for (const outcome of ["pending", "failed", "cancelled"]) {
    const pending = await page.request.post(`${base}/subscription/simulate`, {
      data: { planId: "pro", outcome, reference: randomUUID(), method: "va_demo" },
    });
    expect(pending.status()).toBe(200);
  }
  const entitlement = await page.request.get(`${base}/subscription`);
  expect((await entitlement.json()).data.planId).toBe("free");
  await page.goto("/subscription/checkout?plan=pro");
  await page.getByRole("link", { name: "Lanjutkan simulasi" }).click();
  await expect(page.getByRole("heading", { name: "Simulasi pembayaran" })).toBeVisible();
  await page.screenshot({ path: `${evidence}m04-simulasi.png`, animations: "disabled" });
  await page.getByRole("button", { name: "Jalankan simulasi" }).click();
  await expect(page.getByRole("heading", { name: "Hasil simulasi" })).toBeVisible();
  await expect(page.getByText("Berhasil · Pro")).toBeVisible();
  await page.goto("/dashboard/subscription");
  await expect(page.getByRole("heading", { name: "Paket aktif Pro" })).toBeVisible();
  await page.goto("/dashboard/analytics");
  await expect(page.getByText("Belum dinilai", { exact: true })).toBeVisible();
  await expect(page.getByText("Rating per aspek")).toBeVisible();
  await page.screenshot({ path: `${evidence}m02-analitik.png`, animations: "disabled" });
  const pro = await page.request.get(`${base}/analytics`);
  expect((await pro.json()).data).toMatchObject({ count: 1, average: 5, detailed: true,
    menus: expect.arrayContaining([expect.objectContaining({ label: "Teh Belum Dinilai", count: 0, average: null })]) });
  expect((await page.request.get(`${api}/admin/subscriptions`)).status()).toBe(403);
});

test("T-03/T-06/T-07/T-11/T-19 · QR stabil, pemisahan role, dan monitoring M05", async ({ page, request, browser }) => {
  const merchant = await createUser();
  const other = await createUser();
  const admin = await createUser();
  const business = await onboard(merchant.client, `Gate 04 QR ${randomUUID().slice(0, 8)}`);
  await onboard(other.client, "Gate 04 Tenant lain");
  sql(`insert into public.profiles (id, display_name, role) values ('${admin.id}', 'Admin Gate 04', 'super_admin');`);
  const point = await merchant.client.rpc("create_access_point", {
    p_business_id: business, p_label: "Meja QR Gate 04", p_visit_type: "dine_in",
  });
  expect(point.error).toBeNull();
  const { id, token } = point.data;
  const qr = `${api}/access-points/${id}/qr`;

  expect((await request.get(qr)).status()).toBe(401);
  const otherPage = await browser.newPage({ baseURL: origin });
  await signIn(otherPage, other.identity);
  await expect(otherPage).toHaveURL(/\/dashboard$/);
  expect((await otherPage.request.get(qr)).status()).toBe(404);
  expect((await otherPage.request.patch(`${api}/businesses/${business}/access-points/${id}`, { data: { active: false } })).status()).toBe(403);
  await otherPage.close();

  await signIn(page, merchant.identity);
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/dashboard/access-points");
  await expect(page.getByRole("link", { name: "Buka formulir Meja QR Gate 04" })).toHaveAttribute("href", `${origin}/f/${token}`);
  await page.getByRole("button", { name: "Tampilkan QR" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("img", { name: "QR Code untuk Meja QR Gate 04" })).toHaveJSProperty("complete", true);
  await expect(page.getByLabel("URL NFC dan QR")).toHaveValue(`${origin}/f/${token}`);
  const download = await page.request.get(`${qr}?format=png&download=1`);
  expect(download.status()).toBe(200);
  expect(download.headers()["content-type"]).toBe("image/png");
  expect(download.headers()["content-disposition"]).toContain("attachment");
  expect(await download.body()).toEqual(await QRCode.toBuffer(`${origin}/f/${token}`, { width: 480, margin: 4, errorCorrectionLevel: "M" }));
  await page.screenshot({ path: `${evidence}m05-qr.png`, animations: "disabled" });
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  const edited = await page.request.patch(`${api}/businesses/${business}/access-points/${id}`, {
    data: { active: true, label: "Konter QR Gate 04", visitType: "takeaway" },
  });
  expect(edited.status()).toBe(200);
  const resolved = await request.get(publicPoint(token));
  expect(accessPointResponse.parse(await resolved.json()).data.accessPoint).toEqual({ label: "Konter QR Gate 04", visitType: "takeaway" });

  const adminPage = await browser.newPage({ baseURL: origin });
  await signIn(adminPage, admin.identity);
  await expect(adminPage).toHaveURL(/\/admin$/);
  for (const [path, title] of [["businesses", "Bisnis terdaftar"], ["subscriptions", "Pantauan langganan"], ["access-points", "Pantauan titik akses"]]) {
    await adminPage.goto(`/admin/${path}`);
    await expect(adminPage.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(adminPage.getByRole("main").getByRole("alert")).toHaveCount(0);
    expect((await adminPage.request.get(`${api}/admin/${path}`)).status()).toBe(200);
  }
  await adminPage.screenshot({ path: `${evidence}m05-admin.png`, animations: "disabled" });
  expect((await adminPage.request.patch(`${api}/admin/businesses/${business}`, { data: { status: "suspended" } })).status()).toBe(200);
  expect((await request.get(publicPoint(token))).status()).toBe(404);
  expect((await adminPage.request.patch(`${api}/admin/businesses/${business}`, { data: { status: "active" } })).status()).toBe(200);
  expect((await request.get(publicPoint(token))).status()).toBe(200);
  expect((await adminPage.request.patch(`${api}/admin/access-points/${id}`, { data: { active: false } })).status()).toBe(200);
  expect((await request.get(publicPoint(token))).status()).toBe(404);
  expect(sql(`select count(*) from public.audit_logs where target_id = '${id}' and action = 'access_point.admin_disabled';`)).toBe("1");
  await adminPage.close();
});
