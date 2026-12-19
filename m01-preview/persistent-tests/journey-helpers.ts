import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, type Locator, type Page } from "@playwright/test";
import { accessPointResponse, feedbackResponse, type FeedbackPayload } from "../lib/customer/contract";

export const publicFeedback = "/api/v1/public/feedback";
export const resolvePoint = (token: string) => `/api/v1/public/access-points/${token}`;
const evidencePath = "evidence/gate05";

export async function signIn(page: Page, identity: { email: string; password: string }) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(identity.email);
  await page.getByLabel("Kata sandi").fill(identity.password);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
}

export async function capture(target: Page | Locator, name: string) {
  await target.screenshot({ path: `${evidencePath}/${name}.png`, animations: "disabled" });
}

export function recordDatabaseEvidence(name: string, result: unknown) {
  mkdirSync(evidencePath, { recursive: true });
  writeFileSync(`${evidencePath}/${name}.json`, JSON.stringify(result, null, 2) + "\n");
}

export async function readFromNewApp<T>(page: Page, check: (app: string) => Promise<T>) {
  const app = "http://127.0.0.1:3147";
  const child = spawn(process.execPath, [
    resolve("node_modules/next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "3147",
  ], {
    env: { ...process.env, TAPREVIEW_MOCK: "0", TAPREVIEW_SITE_URL: app },
    stdio: "ignore",
  });
  const exited = once(child, "exit");
  try {
    await expect.poll(async () => {
      if (child.exitCode !== null) return 0;
      return (await page.request.get(`${app}/api/v1/plans`).catch(() => null))?.status();
    }, { timeout: 15_000 }).toBe(200);
    return await check(app);
  } finally {
    child.kill("SIGTERM");
    await exited;
  }
}

export async function createMenuFromDashboard(page: Page, name: string) {
  const form = page.locator("form").filter({ has: page.getByRole("button", { name: "Tambah menu" }) });
  await form.getByLabel("Nama menu").fill(name);
  await form.getByLabel("Kategori").fill("Menu uji");
  await form.getByRole("button", { name: "Tambah menu" }).click();
  await expect(page.getByText(name, { exact: true })).toBeVisible();
}

export async function createPointFromDashboard(page: Page, label: string, type: "dine_in" | "takeaway") {
  await page.goto("/dashboard/access-points");
  const form = page.locator("form").filter({ has: page.getByRole("button", { name: "Buat titik akses" }) });
  await form.getByLabel("Label titik akses").fill(label);
  await form.getByLabel("Tipe kunjungan").selectOption(type);
  await form.getByRole("button", { name: "Buat titik akses" }).click();
  const link = page.getByRole("link", { name: `Buka formulir ${label}` });
  await expect(link).toBeVisible();
  const url = await link.getAttribute("href");
  if (!url) throw new Error("URL publik titik baru tidak tersedia.");
  return new URL(url);
}

export async function chooseSimulation(page: Page, plan: "Pro" | "Business", result: "pending" | "success" | "failed" | "cancelled") {
  await page.goto(`/subscription/checkout?plan=${plan.toLowerCase()}`);
  await expect(page.getByRole("heading", { name: `Konfirmasi paket ${plan}` })).toBeVisible();
  await page.getByRole("link", { name: "Lanjutkan simulasi" }).click();
  await page.getByLabel("Hasil simulasi").selectOption(result);
  await page.getByRole("button", { name: "Jalankan simulasi" }).click();
}

export async function sendGuestFeedback(guest: Page, point: URL, options: {
  type: "dine_in" | "takeaway"; overall: 1 | 5; aspect: 1 | 3; menus: Record<string, 1 | 2 | 4>;
  comment?: string; reviewUrl: string; dropFirstResponse?: boolean;
}) {
  const { type, overall, aspect, menus, comment, reviewUrl, dropFirstResponse } = options;
  const token = point.pathname.split("/").at(-1)!;
  const resolved = await guest.request.get(resolvePoint(token));
  expect(resolved.status()).toBe(200);
  const { data } = accessPointResponse.parse(await resolved.json());
  expect(data.accessPoint.visitType).toBe(type);
  expect(data.isFixture).toBeUndefined();
  expect(data.aspects).toHaveLength(type === "dine_in" ? 5 : 4);

  await guest.goto(point.href);
  await expect(guest.getByRole("group")).toHaveCount(data.aspects.length + 1);
  if (type === "takeaway") {
    await expect(guest.getByRole("group", { name: "Kemasan" })).toBeVisible();
    await expect(guest.getByRole("group", { name: "Kenyamanan" })).toHaveCount(0);
  } else {
    await expect(guest.getByRole("group", { name: "Kenyamanan" })).toBeVisible();
    await expect(guest.getByRole("group", { name: "Kemasan" })).toHaveCount(0);
  }
  for (const field of await guest.getByRole("group").all())
    await field.getByRole("radio", { name: new RegExp(`^${aspect} bintang`) }).check();
  await guest.getByRole("group", { name: "Rating keseluruhan" })
    .getByRole("radio", { name: new RegExp(`^${overall} bintang`) }).check();
  await guest.getByRole("button", { name: "Lanjutkan" }).click();
  for (const [name, score] of Object.entries(menus)) {
    await guest.getByRole("checkbox", { name: new RegExp(name) }).check();
    await guest.getByRole("group", { name: `Rating ${name}` })
      .getByRole("radio", { name: new RegExp(`^${score} bintang`) }).check();
  }
  await capture(guest, `pelanggan-${type}-menu`);
  await guest.getByRole("button", { name: "Lanjutkan" }).click();
  if (comment) await guest.getByRole("textbox", { name: /Kritik dan saran/ }).fill(comment);

  let original: { payload: FeedbackPayload; receipt: { feedbackId: string; submittedAt: string } } | undefined;
  if (dropFirstResponse) {
    await guest.route(`**${publicFeedback}`, async (route) => {
      const stored = await route.fetch();
      expect(stored.status()).toBe(201);
      original = {
        payload: route.request().postDataJSON(),
        receipt: feedbackResponse.parse(await stored.json()).data,
      };
      await route.abort("failed");
    }, { times: 1 });
    await guest.getByRole("button", { name: "Kirim umpan balik" }).click();
    await expect(guest.getByRole("button", { name: "Coba kirim lagi" })).toBeVisible();
    if (comment) await expect(guest.getByRole("textbox", { name: /Kritik dan saran/ })).toHaveValue(comment);
  }
  const submitted = guest.waitForResponse((response) => response.url().endsWith(publicFeedback));
  await guest.getByRole("button", { name: dropFirstResponse ? "Coba kirim lagi" : "Kirim umpan balik" }).click();
  const saved = await submitted;
  expect(saved.status()).toBe(dropFirstResponse ? 200 : 201);
  const receipt = feedbackResponse.parse(await saved.json()).data;
  const payload = saved.request().postDataJSON() as FeedbackPayload;
  expect(payload.overallRating).toBe(overall);
  if (dropFirstResponse) {
    expect(original).toEqual({ receipt, payload });
  }
  await expect(guest.getByRole("heading", { name: "Terima kasih!" })).toBeFocused();
  await expect(guest.getByRole("link", { name: /Buka Google Review/ })).toHaveAttribute("href", reviewUrl);
  await expect(guest).toHaveURL(point.href);
  await capture(guest, `pelanggan-${type}-receipt`);
  return { receipt, payload };
}
