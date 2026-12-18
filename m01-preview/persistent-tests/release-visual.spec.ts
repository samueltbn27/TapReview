import { expect, test } from "@playwright/test";
import axe from "axe-core";
import { createUser, onboard, origin, sql } from "./helpers";
import { signIn } from "./journey-helpers";

test("T-21/23 · layout dan console produksi pada landing, form, merchant dan admin", async ({ page, browser }) => {
  const merchant = await createUser();
  const admin = await createUser();
  const business = await onboard(merchant.client, "Kedai Pemeriksaan Release");
  const { data: point, error } = await merchant.client.rpc("create_access_point", {
    p_business_id: business, p_visit_type: "dine_in", p_label: "Meja 01",
  });
  expect(error).toBeNull();
  sql(`insert into public.profiles(id, display_name, role) values ('${admin.id}', 'Admin QA Release', 'super_admin');`);
  const visitor = await browser.newPage({ baseURL: origin });
  const superAdmin = await browser.newPage({ baseURL: origin });
  const severe: string[] = [];
  for (const tab of [page, visitor, superAdmin]) {
    tab.on("pageerror", (err) => severe.push(err.message));
    tab.on("console", (msg) => {
      if (msg.type() === "error") severe.push(msg.text());
    });
    await tab.emulateMedia({ reducedMotion: "reduce" });
  }
  await signIn(page, merchant.identity);
  await expect(page).toHaveURL(/\/dashboard$/);
  await signIn(superAdmin, admin.identity);
  await expect(superAdmin).toHaveURL(/\/admin$/);
  for (const width of [320, 390, 768, 1024, 1440]) {
    for (const [tab, path, label] of [
      [visitor, "/", "landing"], [visitor, `/f/${point.token}`, "customer"],
      [page, "/dashboard/analytics", "merchant"], [superAdmin, "/admin", "admin"],
    ] as const) {
      await tab.setViewportSize({ width, height: 844 });
      expect((await tab.goto(path, { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
      await expect(tab.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
      if (label === "customer") await expect(tab.getByRole("group")).toHaveCount(6);
      expect(await tab.evaluate(() => document.documentElement.scrollWidth), `${label} ${width}px`).toBe(width);
      if (width === 390 || width === 1440) {
        await tab.screenshot({ path: `evidence/gate06/${label}-${width}.png`, animations: "disabled" });
      }
      if (width === 390) {
        if (label === "admin") {
          const table = tab.getByRole("region", { name: "Tabel pantauan bisnis" });
          await table.focus();
          await expect(table).toBeFocused();
        }
        await tab.addScriptTag({ content: axe.source });
        const errors = await tab.evaluate(async () => {
          const browser = window as typeof window & { axe: typeof axe };
          const audit = await browser.axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] });
          return audit.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
        });
        expect(errors, label).toEqual([]);
      }
    }
  }
  expect(severe).toEqual([]);
  await visitor.close();
  await superAdmin.close();
});
