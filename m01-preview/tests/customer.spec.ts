import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import axe from "axe-core";
import type { CustomerAccess, FeedbackPayload } from "../lib/customer/contract";

const dineIn = "/f/demo-dine-in";
const takeaway = "/f/demo-takeaway";
const endpoint = "/api/v1/public/feedback";
const overallTitle = "Bagaimana pengalaman Anda?";
const reviewUrl = "https://search.google.com/local/writereview?placeid=tapreview-demo";
const evidence = "evidence";

async function open(page: Page, path = dineIn) {
  await page.goto(path);
  await expect(page.getByRole("heading", { name: overallTitle })).toBeVisible();
}

async function rateExperience(page: Page, score = 5) {
  for (const field of await page.getByRole("group").all()) {
    await field.getByRole("radio", { name: new RegExp(`^${score} bintang`) }).check();
  }
}

async function goToComment(page: Page, score = 5) {
  await rateExperience(page, score);
  await page.getByRole("button", { name: "Lanjutkan" }).click();
  await page.getByRole("button", { name: "Lewati menu" }).click();
}

async function screenshot(page: Page, name: string) {
  mkdirSync(evidence, { recursive: true });
  await page.screenshot({ path: `${evidence}/${name}.png`, fullPage: true, animations: "disabled" });
}

async function checkA11y(page: Page) {
  await page.addScriptTag({ content: axe.source });
  const results = await page.evaluate(async () => {
    const browser = window as typeof window & { axe: typeof axe };
    return (await browser.axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] })).violations;
  });
  expect(results.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
}

test("dine-in · rating 1, menu ganda, komentar dan Google Review", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await expect(page.getByText("Data uji", { exact: true })).toBeVisible();
  await expect(page.getByText("Meja 04")).toBeVisible();
  await expect(page.getByRole("group", { name: "Kebersihan" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Kenyamanan" })).toBeVisible();
  await expect(page.getByText("Kemasan", { exact: true })).toHaveCount(0);
  await rateExperience(page, 1);
  await page.getByRole("button", { name: "Lanjutkan" }).click();
  await expect(page.getByText("Espresso Jeruk")).toHaveCount(0);

  await page.getByRole("checkbox", { name: /Es Kopi Susu Sela/ }).check();
  await page.getByRole("checkbox", { name: /Kroisan Mentega/ }).check();
  await page.getByRole("checkbox", { name: /Kroisan Mentega/ }).uncheck();
  await expect(page.getByRole("group", { name: "Rating Kroisan Mentega" })).toHaveCount(0);
  await page.getByRole("checkbox", { name: /Kroisan Mentega/ }).check();
  await page.getByRole("button", { name: "Lanjutkan" }).click();
  await expect(page.getByText("Pilih rating untuk menu ini.")).toHaveCount(2);
  await page.getByRole("group", { name: "Rating Es Kopi Susu Sela" }).getByRole("radio", { name: /^4 bintang/ }).check();
  await page.getByRole("group", { name: "Rating Kroisan Mentega" }).getByRole("radio", { name: /^3 bintang/ }).check();
  await checkA11y(page);
  await screenshot(page, "06-menu-390");
  await page.getByRole("button", { name: "Lanjutkan" }).click();
  await page.getByRole("textbox", { name: /Kritik dan saran/ }).fill("  Pesanan saya datang terlambat.  ");
  const saved = page.waitForResponse((response) => response.url().endsWith(endpoint) && response.status() === 201);
  await page.getByRole("button", { name: "Kirim umpan balik" }).click();
  const response = await saved;
  const payload = response.request().postDataJSON() as FeedbackPayload;
  expect(payload.overallRating).toBe(1);
  expect(payload.aspectRatings).toHaveLength(5);
  expect(payload.menuRatings.map(({ rating }) => rating)).toEqual([4, 3]);
  expect(payload.comment).toBe("Pesanan saya datang terlambat.");
  expect(payload).not.toHaveProperty("businessId");
  await expect(page.getByRole("heading", { name: "Terima kasih!" })).toBeFocused();
  await expect(page.getByRole("link", { name: /Buka Google Review/ })).toHaveAttribute("href", reviewUrl);
  await checkA11y(page);
  await screenshot(page, "07-terima-kasih-390");
});

test("takeaway · rating 5, opsi lewati menu dan komentar kosong", async ({ page }) => {
  await open(page, takeaway);
  await expect(page.getByText("Bawa pulang", { exact: true })).toBeVisible();
  await expect(page.getByRole("group", { name: "Kemasan" })).toBeVisible();
  await expect(page.getByRole("group", { name: /Kenyamanan|Kebersihan/ })).toHaveCount(0);
  await goToComment(page);
  const saved = page.waitForResponse((response) => response.url().endsWith(endpoint) && response.status() === 201);
  await page.getByRole("button", { name: "Kirim umpan balik" }).click();
  const payload = (await saved).request().postDataJSON() as FeedbackPayload;
  expect(payload.overallRating).toBe(5);
  expect(payload.aspectRatings).toHaveLength(4);
  expect(payload.menuRatings).toEqual([]);
  expect(payload).not.toHaveProperty("comment");
  await expect(page.getByRole("link", { name: /Buka Google Review/ })).toHaveAttribute("href", reviewUrl);
});

test("respons produksi · tampilan pelanggan memakai identitas bisnis tanpa label data uji", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/v1/public/access-points/*", async (route) => {
    const response = await route.fetch();
    const { data } = await response.json() as { data: CustomerAccess };
    delete data.isFixture;
    await route.fulfill({ response, json: { data } });
  });
  await open(page);
  await expect(page.getByText("Kopi Sela", { exact: true })).toBeVisible();
  await expect(page.getByText("Data uji", { exact: true })).toHaveCount(0);
  await screenshot(page, "10-tampilan-pelanggan-390");
});

test("profil bisnis dari API · nama dan logo dapat diganti tanpa memperbesar kartu mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const assets = "https://assets.tapreview.test";
  let profile = { name: "Kedai Sore", logoUrl: `${assets}/kedai-sore.svg` };
  await page.route(`${assets}/**`, (route) => {
    const headers = route.request().headers();
    expect(headers.referer).toBeUndefined();
    return route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="18" fill="#0F766E"/><circle cx="48" cy="43" r="18" fill="#FDE68A"/><path d="M24 70h48" stroke="#D1FAE5" stroke-width="6" stroke-linecap="round"/></svg>',
    });
  });
  await page.route("**/api/v1/public/access-points/*", async (route) => {
    const response = await route.fetch();
    const { data } = await response.json() as { data: CustomerAccess };
    await route.fulfill({ response, json: { data: { ...data, business: { ...data.business, ...profile } } } });
  });

  const logo = page.locator(".business-symbol img");
  await open(page);
  await expect(page.getByText("Kedai Sore", { exact: true })).toBeVisible();
  await expect(logo).toHaveAttribute("src", profile.logoUrl);
  await expect(logo).toHaveJSProperty("naturalWidth", 96);
  expect((await logo.boundingBox())?.height).toBeLessThanOrEqual(36);
  await screenshot(page, "12-logo-bisnis-390");

  profile = { name: "Kedai Pagi", logoUrl: `${assets}/kedai-pagi.svg` };
  await open(page);
  await expect(page.getByText("Kedai Pagi", { exact: true })).toBeVisible();
  await expect(logo).toHaveAttribute("src", profile.logoUrl);
  await expect(logo).toHaveJSProperty("naturalWidth", 96);
});

test("logo kosong, format keliru, HTTP atau gagal dimuat memakai ikon cadangan", async ({ page }) => {
  const unavailable = "https://assets.tapreview.test/missing";
  await page.route(unavailable, (route) => route.fulfill({ status: 404 }));
  let invalidImageRequested = false;
  await page.route("http://assets.tapreview.test/**", (route) => {
    invalidImageRequested = true;
    return route.abort();
  });

  const logo = page.locator(".business-symbol img");
  const fallback = page.locator(".business-symbol svg");
  for (const logoUrl of [null, 123, "http://assets.tapreview.test/unsafe.png", unavailable]) {
    await page.route("**/api/v1/public/access-points/*", async (route) => {
      const response = await route.fetch();
      const { data } = await response.json() as { data: CustomerAccess };
      await route.fulfill({ response, json: { data: { ...data, business: { ...data.business, logoUrl } } } });
    }, { times: 1 });
    await open(page);
    await expect(fallback).toBeVisible();
    await expect(logo).toHaveCount(0);
  }
  expect(invalidImageRequested).toBe(false);
});

test("validasi rating dan komentar · fokus, keyboard dan langkah kembali", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Lanjutkan" }).click();
  await expect(page.getByText("Pilih rating keseluruhan.")).toBeVisible();
  await expect(page.getByText("Pilih rating untuk aspek ini.")).toHaveCount(5);
  const overall = page.getByRole("group", { name: "Rating keseluruhan" });
  await expect(overall.getByRole("radio", { name: /^1 bintang/ })).toBeFocused();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await expect(overall.getByRole("radio", { name: /^2 bintang/ })).toBeChecked();
  await expect(overall.getByText("2 dari 5 · Buruk")).toBeVisible();
  await expect(overall.locator('.rating-star[data-filled="true"]')).toHaveCount(2);
  await goToComment(page);
  const textbox = page.getByRole("textbox", { name: /Kritik dan saran/ });
  await textbox.fill("a".repeat(1001));
  await page.getByRole("button", { name: "Kirim umpan balik" }).click();
  await expect(textbox).toBeFocused();
  await expect(page.getByText(/Ringkas saran Anda/)).toBeVisible();
  await checkA11y(page);
  await page.getByRole("button", { name: "Kembali" }).click();
  await page.getByRole("button", { name: "Kembali" }).click();
  await expect(overall.getByRole("radio", { name: /^5 bintang/ })).toBeChecked();
});

test("token invalid, nonaktif, dan bisnis ditangguhkan memberikan pesan yang sama", async ({ page }) => {
  for (const token of ["token-tidak-dikenal", "demo-nonaktif", "demo-bisnis-ditangguhkan"]) {
    await page.goto(`/f/${token}`);
    await expect(page.getByRole("heading", { name: "Tautan tidak tersedia" })).toBeFocused();
    await expect(page.getByRole("button", { name: "Lanjutkan" })).toHaveCount(0);
  }
  await screenshot(page, "08-tautan-tidak-tersedia");
});

test("muat ulang GET setelah jaringan gagal", async ({ page }) => {
  await page.route("**/api/v1/public/access-points/*", (route) => route.abort("internetdisconnected"), { times: 1 });
  await page.goto(dineIn);
  await expect(page.getByRole("heading", { name: "Formulir belum bisa dimuat" })).toBeFocused();
  await page.getByRole("button", { name: "Coba muat kembali" }).click();
  await expect(page.getByRole("heading", { name: overallTitle })).toBeVisible();
});

test("GET 429 · pesan batas permintaan dan muat ulang", async ({ page }) => {
  await page.route("**/api/v1/public/access-points/*", (route) =>
    route.fulfill({ status: 429, json: { error: { code: "RATE_LIMITED", message: "Coba kembali." } } }),
  { times: 1 });
  await page.goto(dineIn);
  await expect(page.getByRole("heading", { name: "Terlalu banyak permintaan" })).toBeFocused();
  await expect(page.getByText("Tunggu sebentar, lalu coba muat kembali.")).toBeVisible();
  await page.getByRole("button", { name: "Coba muat kembali" }).click();
  await expect(page.getByRole("heading", { name: overallTitle })).toBeVisible();
});

for (const field of ["aspects", "menus"] as const) {
  test(`GET rusak · ID duplikat pada ${field}`, async ({ page }) => {
    await page.route("**/api/v1/public/access-points/*", async (route) => {
      const response = await route.fetch();
      const { data } = await response.json() as { data: CustomerAccess };
      await route.fulfill({ response, json: { data: { ...data, [field]: [...data[field], data[field][0]] } } });
    }, { times: 1 });
    await page.goto(dineIn);
    await expect(page.getByRole("heading", { name: "Formulir belum bisa dimuat" })).toBeFocused();
    await page.getByRole("button", { name: "Coba muat kembali" }).click();
    await expect(page.getByRole("heading", { name: overallTitle })).toBeVisible();
  });
}

test("menu kosong dan URL review kosong atau berbahaya", async ({ page }) => {
  for (const googleReviewUrl of [null, "https://search.google.com.example.org/local/writereview"]) {
    await page.route("**/api/v1/public/access-points/*", async (route) => {
      const response = await route.fetch();
      const { data } = await response.json() as { data: CustomerAccess };
      await route.fulfill({ response, json: { data: { ...data, business: { ...data.business, googleReviewUrl } } } });
    }, { times: 1 });
    await open(page, "/f/demo-tanpa-menu");
    await rateExperience(page);
    await page.getByRole("button", { name: "Lanjutkan" }).click();
    await expect(page.getByText("Belum ada menu", { exact: false })).toBeVisible();
    await page.getByRole("button", { name: "Lewati menu" }).click();
    await page.getByRole("button", { name: "Kirim umpan balik" }).click();
    await expect(page.getByRole("heading", { name: "Terima kasih!" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Buka Google Review/ })).toHaveCount(0);
  }
});

test("klik ganda dan respons hilang · retry menggunakan payload yang sama", async ({ page }) => {
  const submissions: Array<{ body: FeedbackPayload; status: number; feedbackId: string }> = [];
  await page.route(`**${endpoint}`, async (route) => {
    const response = await route.fetch();
    const { data } = await response.json();
    submissions.push({ body: route.request().postDataJSON(), status: response.status(), feedbackId: data.feedbackId });
    if (submissions.length === 1) await route.abort("internetdisconnected");
    else await route.fulfill({ response });
  });
  await open(page);
  await goToComment(page);
  await page.getByRole("textbox", { name: /Kritik dan saran/ }).fill("Terima kasih atas pelayanannya.");
  await page.getByRole("button", { name: "Kirim umpan balik" }).evaluate((button) => {
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
  });
  await expect(page.getByRole("main").getByRole("alert")).toContainText("belum bisa dikonfirmasi");
  await expect(page.getByRole("textbox", { name: /Kritik dan saran/ })).toHaveValue("Terima kasih atas pelayanannya.");
  await expect(page.getByRole("heading", { name: "Terima kasih!" })).toHaveCount(0);
  expect(submissions).toHaveLength(1);
  await screenshot(page, "09-pengiriman-perlu-retry");
  await page.getByRole("button", { name: "Coba kirim lagi" }).click();
  await expect(page.getByRole("heading", { name: "Terima kasih!" })).toBeVisible();
  expect(submissions).toHaveLength(2);
  expect(submissions.map(({ status }) => status)).toEqual([201, 200]);
  expect(submissions[1].body).toEqual(submissions[0].body);
  expect(submissions[1].feedbackId).toBe(submissions[0].feedbackId);
});

test("POST 429 · input utuh dan retry memakai kunci awal", async ({ page }) => {
  const submissions: FeedbackPayload[] = [];
  await page.route(`**${endpoint}`, async (route) => {
    submissions.push(route.request().postDataJSON());
    if (submissions.length === 1) {
      await route.fulfill({ status: 429, json: { error: { code: "RATE_LIMITED", message: "Coba kembali." } } });
    } else {
      await route.continue();
    }
  });
  await open(page);
  await goToComment(page);
  const comment = page.getByRole("textbox", { name: /Kritik dan saran/ });
  await comment.fill("Saran untuk kasir.");
  await page.getByRole("button", { name: "Kirim umpan balik" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Terlalu banyak percobaan");
  await expect(comment).toHaveValue("Saran untuk kasir.");
  await page.getByRole("button", { name: "Coba kirim lagi" }).click();
  await expect(page.getByRole("heading", { name: "Terima kasih!" })).toBeVisible();
  expect(submissions).toHaveLength(2);
  expect(submissions[1]).toEqual(submissions[0]);
});

test("mock API · payload invalid tanpa partial write dan konflik idempotensi", async ({ request }) => {
  const result = await request.get("/api/v1/public/access-points/demo-dine-in");
  const otherResult = await request.get("/api/v1/public/access-points/demo-bisnis-lain");
  const { data } = await result.json() as { data: CustomerAccess };
  const { data: other } = await otherResult.json() as { data: CustomerAccess };
  const payload: FeedbackPayload = {
    accessToken: "demo-dine-in",
    submissionKey: randomUUID(),
    overallRating: 5,
    aspectRatings: data.aspects.map(({ id }) => ({ aspectId: id, rating: 4 })),
    menuRatings: [{ menuId: data.menus[0].id, rating: 4 }],
  };

  for (const invalid of [
    { overallRating: 0 }, { overallRating: 6 }, { overallRating: 2.5 },
    { menuRatings: [{ menuId: other.menus[0].id, rating: 4 }] },
    { menuRatings: [{ menuId: "00000000-0000-4000-8000-000000000199", rating: 4 }] },
    { menuRatings: [...payload.menuRatings, ...payload.menuRatings] },
    { aspectRatings: [{ aspectId: other.aspects[0].id, rating: 4 }, ...payload.aspectRatings.slice(1)] },
    { comment: "a".repeat(1001) }, { businessId: "override" },
  ]) {
    expect((await request.post(endpoint, { data: { ...payload, ...invalid } })).status()).toBe(422);
  }
  expect((await request.post(endpoint, { data: { ...payload, accessToken: "demo-nonaktif" } })).status()).toBe(404);
  expect((await request.post(endpoint, { data: { ...payload, accessToken: "demo-bisnis-ditangguhkan" } })).status()).toBe(404);
  const responses = await Promise.all([
    request.post(endpoint, { data: payload }),
    request.post(endpoint, { data: payload }),
  ]);
  expect(responses.map((response) => response.status()).sort()).toEqual([200, 201]);
  expect(await responses[0].json()).toEqual(await responses[1].json());
  expect((await request.post(endpoint, { data: { ...payload, overallRating: 1 } })).status()).toBe(409);
});

test.describe("sentuhan di Chrome mobile emulation", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("memilih rating dan melanjutkan dengan tap", async ({ page }) => {
    await open(page, takeaway);
    for (const field of await page.getByRole("group").all()) {
      const radio = field.getByRole("radio", { name: /^4 bintang/ });
      await radio.tap();
      await expect(radio).toBeChecked();
    }
    await screenshot(page, "13-rating-terpilih-390");
    await page.getByRole("button", { name: "Lanjutkan" }).tap();
    await expect(page.getByRole("heading", { name: "Apa yang Anda pesan?" })).toBeFocused();
    const menuChoice = page.getByRole("checkbox", { name: /Es Kopi Susu Sela/ });
    const menuRating = page.getByRole("group", { name: "Rating Es Kopi Susu Sela" });
    await expect(menuRating).toHaveCount(0);
    await menuChoice.tap();
    await expect(menuChoice).toBeChecked();
    await expect(menuRating).toBeVisible();
  });
});

test("mobile 390 × 844 · penilaian dan tombol lanjut muat di layar awal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await page.evaluate(() => document.fonts.ready);
  const lastRating = page.getByRole("group", { name: "Harga" });
  await expect(lastRating).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: "Lanjutkan" })).toBeInViewport({ ratio: 1 });
  await expect(page.locator("html")).toHaveJSProperty("scrollHeight", 844);
});

test("mobile 320 × 640 · tombol tetap terlihat dan fokus validasi bebas dari toolbar", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  await page.evaluate(() => document.fonts.ready);
  const next = page.getByRole("button", { name: "Lanjutkan" });
  await expect(next).toBeInViewport({ ratio: 1 });
  const scroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  expect(scroll).toBeLessThanOrEqual(312);
  mkdirSync(evidence, { recursive: true });
  await page.screenshot({ path: `${evidence}/11-tombol-mobile-320.png`, animations: "disabled" });

  const groups = await page.getByRole("group").all();
  for (const group of groups.slice(0, -1)) await group.getByRole("radio", { name: /^5 bintang/ }).check();
  await next.click();
  const missingRating = page.getByRole("group", { name: "Harga" }).getByRole("radio", { name: /^1 bintang/ });
  await expect(missingRating).toBeFocused();
  const toolbar = page.locator(".form-actions");
  await expect.poll(async () => {
    const [toolbarBounds, ratingBounds] = await Promise.all([toolbar.boundingBox(), missingRating.boundingBox()]);
    return Boolean(toolbarBounds && ratingBounds && ratingBounds.y >= 0 &&
      ratingBounds.y + ratingBounds.height <= toolbarBounds.y);
  }).toBe(true);
});

test("label panjang · profil, aspek dan menu bebas overflow di semua lebar", async ({ page }) => {
  const businessName = "Kedai Kopi dan Dapur Komunitas Ruang Sore Yogyakarta";
  const pointLabel = "Meja dekat jendela di area keluarga lantai dua";
  const aspectLabel = "Kenyamanan dan aksesibilitas ruang duduk untuk keluarga";
  const menuName = "Paket Nasi Panggang Ayam Rempah dengan Es Teh Melati";
  await page.route("**/api/v1/public/access-points/*", async (route) => {
    const response = await route.fetch();
    const { data } = await response.json() as { data: CustomerAccess };
    data.business.name = businessName;
    data.accessPoint.label = pointLabel;
    data.aspects[0].label = aspectLabel;
    data.menus[0].name = menuName;
    await route.fulfill({ response, json: { data } });
  });

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await open(page);
    await expect(page.getByText(businessName, { exact: true })).toBeVisible();
    await expect(page.getByText(pointLabel, { exact: true })).toBeVisible();
    await expect(page.locator("html")).toHaveJSProperty("scrollWidth", width);

    const aspect = page.getByRole("group", { name: aspectLabel });
    const legend = await aspect.locator("legend").boundingBox();
    const firstRating = await aspect.getByRole("radio", { name: /^1 bintang/ }).boundingBox();
    if (!legend || !firstRating) throw new Error("Label dan radio aspek harus terlihat.");
    if (width < 375) expect(legend.y + legend.height).toBeLessThanOrEqual(firstRating.y);
    else expect(legend.x + legend.width).toBeLessThanOrEqual(firstRating.x);

    await rateExperience(page);
    await page.getByRole("button", { name: "Lanjutkan" }).click();
    await page.getByRole("checkbox", { name: new RegExp(menuName) }).check();
    await page.getByRole("group", { name: `Rating ${menuName}` }).getByRole("radio", { name: /^4 bintang/ }).check();
    await expect(page.locator("html")).toHaveJSProperty("scrollWidth", width);
    await page.getByRole("button", { name: "Lanjutkan" }).click();
    await page.getByRole("textbox", { name: /Kritik dan saran/ }).focus();
    await expect(page.locator(".form-actions")).toHaveCSS("position", "static");
    await expect(page.locator("html")).toHaveJSProperty("scrollWidth", width);
  }
});

for (const [index, width] of [320, 390, 768, 1024, 1440].entries()) {
  test(`viewport ${width}px · layout, target rating dan aksesibilitas`, async ({ page }) => {
    await page.setViewportSize({ width, height: width >= 768 ? 990 : 844 });
    await open(page);
    const layout = await page.evaluate(() => ({
      actual: document.documentElement.scrollWidth,
      expected: window.innerWidth,
      rating: Array.from(document.querySelectorAll(".rating-option"), (node) => {
        const { width, height } = node.getBoundingClientRect();
        return { width, height };
      }),
    }));
    expect(layout.actual).toBe(layout.expected);
    expect(layout.rating.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
    await checkA11y(page);
    await screenshot(page, `0${index + 1}-pengalaman-${width}`);
    await rateExperience(page);
    await page.getByRole("button", { name: "Lanjutkan" }).click();
    const menuChoiceSizes = await page.getByRole("checkbox").evaluateAll((choices) =>
      choices.map((choice) => {
        const { width, height } = choice.getBoundingClientRect();
        return { width, height };
      }),
    );
    expect(menuChoiceSizes.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
    await page.getByRole("checkbox", { name: /Es Kopi Susu Sela/ }).check();
    const menuRating = page.getByRole("group", { name: "Rating Es Kopi Susu Sela" });
    const menuTargets = await menuRating.getByRole("radio").evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().width),
    );
    expect(menuTargets.every((size) => size >= 44)).toBe(true);
    await expect(page.locator("html")).toHaveJSProperty("scrollWidth", width);
    await menuRating.getByRole("radio", { name: /^5 bintang/ }).check();
    await page.getByRole("button", { name: "Lanjutkan" }).click();
    await expect(page.locator("html")).toHaveJSProperty("scrollWidth", width);
  });
}
