import { expect, test } from "@playwright/test";
import { createUser, onboard } from "./helpers";
import { signIn } from "./journey-helpers";

test("M04 landing · anchors, harga database dan motion di lima viewport", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const plans = await request.get("/api/v1/plans");
  expect(plans.status()).toBe(200);
  expect((await plans.json()).data.map(({ id, monthlyPrice, accessPointLimit }:
    { id: string; monthlyPrice: number; accessPointLimit: number }) => [id, monthlyPrice, accessPointLimit]))
    .toEqual([["free", 0, 1], ["pro", 29000, 10], ["business", 79000, 30]]);

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: width === 390 ? "reduce" : "no-preference" });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const fragments = await page.locator("a[href^='#']").evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")!).filter((href) => href.length > 1));
    for (const fragment of new Set(fragments)) {
      expect(await page.locator(fragment).count(), fragment).toBe(1);
    }
    await expect(page.getByRole("heading", { name: "Estimasi biaya bulanan" })).toHaveCount(0);
    await expect(page.locator("#harga")).toContainText("Rp79.000");
    if (width === 390 || width === 1440)
      await page.screenshot({ path: `evidence/gate05_1/landing-${width}.png`, animations: "disabled" });
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".hero-actions").getByRole("link", { name: "Lihat Demo" }).click();
  await expect(page).toHaveURL(/#demo$/);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  await page.getByRole("navigation", { name: "Produk di footer" }).getByRole("link", { name: "Harga" }).click();
  await expect(page).toHaveURL(/#harga$/);
  for (const path of ["/akses/kontak", "/akses/privasi", "/akses/ketentuan", "/login", "/register"]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  expect(errors).toEqual([]);
});

test("M04 subscription · ringkasan Free dan Pro memakai sumber data dan sesi bersama", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/subscription/checkout?plan=free");
  await expect(page).toHaveURL(/\/register$/);
  await expect(page.getByRole("complementary", { name: "Ringkasan paket Free" })).toContainText("Rp0");
  await expect(page.getByText(/tidak memerlukan pembayaran/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.screenshot({ path: "evidence/gate05_1/register-free.png", animations: "disabled" });

  const merchant = await createUser();
  await onboard(merchant.client, "Kedai Uji Sinkron M04");
  await signIn(page, merchant.identity);
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/subscription/checkout?plan=pro");
  await expect(page.getByRole("heading", { name: "Konfirmasi paket Pro" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Ringkasan paket Pro" })).toContainText("Rp29.000");
  await expect(page.getByText("Kedai Uji Sinkron M04 · Paket aktif Free")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole("link", { name: "Lanjutkan simulasi" }).click();
  await expect(page.getByRole("heading", { name: "Simulasi pembayaran" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Ringkasan paket Pro" })).toBeVisible();
  await page.getByRole("button", { name: "Jalankan simulasi" }).click();
  await expect(page.getByText("Berhasil · Pro")).toBeVisible();
  await page.getByRole("link", { name: "Lihat paket aktif" }).click();
  await expect(page.getByRole("heading", { name: "Paket aktif Pro" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Pro.*Berhasil/ })).toBeVisible();
});
