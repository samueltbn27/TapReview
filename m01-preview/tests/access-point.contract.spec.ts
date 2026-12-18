import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { accessPointResponse, apiErrorResponse, businessLogoUrl } from "../lib/customer/contract";

const external = Boolean(process.env.TAPREVIEW_CONTRACT_BASE_URL);

function fixtureToken(setting: string, mockToken: string) {
  if (!external) return mockToken;
  const value = process.env[setting]?.trim();
  if (!value) throw new Error(`Isi ${setting} dengan token fixture di server lokal.`);
  return value;
}

function endpoint(token: string) {
  return `/api/v1/public/access-points/${encodeURIComponent(token)}`;
}

const activeFixtures = [
  { type: "dine_in", setting: "TAPREVIEW_DINE_IN_TOKEN", mockToken: "demo-dine-in" },
  { type: "takeaway", setting: "TAPREVIEW_TAKEAWAY_TOKEN", mockToken: "demo-takeaway" },
] as const;

for (const { type, setting, mockToken } of activeFixtures) {
  test(`kontrak GET · titik aktif ${type} mengembalikan proyeksi publik`, async ({ request }) => {
    const response = await request.get(endpoint(fixtureToken(setting, mockToken)), { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toContain("no-store");
    const wire = await response.json();
    const { data } = accessPointResponse.parse(wire);
    expect(data.accessPoint.visitType).toBe(type);
    expect(Object.keys(wire)).toEqual(["data"]);
    expect(Object.keys(wire.data).sort()).toEqual(
      external ? ["accessPoint", "aspects", "business", "menus"] : ["accessPoint", "aspects", "business", "isFixture", "menus"],
    );
    const hasLogo = Object.hasOwn(wire.data.business, "logoUrl");
    expect(Object.keys(wire.data.business).sort()).toEqual(
      hasLogo ? ["googleReviewUrl", "logoUrl", "name"] : ["googleReviewUrl", "name"],
    );
    expect(accessPointResponse.safeParse({
      data: { ...data, business: { ...data.business, googleReviewUrl: null } },
    }).success).toBe(true);
    expect(accessPointResponse.safeParse({
      data: { ...data, business: { name: data.business.name } },
    }).success).toBe(false);
    if (hasLogo && wire.data.business.logoUrl !== null) {
      expect(typeof wire.data.business.logoUrl).toBe("string");
      expect(businessLogoUrl(data.business.logoUrl)).toBeDefined();
    }
    expect(Object.keys(wire.data.accessPoint).sort()).toEqual(["label", "visitType"]);
    for (const aspect of wire.data.aspects) {
      expect(Object.keys(aspect).sort()).toEqual(["id", "label"]);
    }
    for (const menu of wire.data.menus) {
      expect(Object.keys(menu).sort()).toEqual("category" in menu ? ["category", "id", "name"] : ["id", "name"]);
    }
  });
}

const unavailableFixtures = [
  { name: "token tidak dikenal", token: () => randomUUID() },
  { name: "titik nonaktif", token: () => fixtureToken("TAPREVIEW_INACTIVE_TOKEN", "demo-nonaktif") },
  { name: "bisnis ditangguhkan", token: () => fixtureToken("TAPREVIEW_SUSPENDED_TOKEN", "demo-bisnis-ditangguhkan") },
];

for (const { name, token } of unavailableFixtures) {
  test(`kontrak GET · ${name} mengembalikan 404`, async ({ request }) => {
    const response = await request.get(endpoint(token()), { maxRedirects: 0 });
    expect(response.status()).toBe(404);
    expect(response.headers()["cache-control"]).toContain("no-store");
    const body = await response.json();
    expect(apiErrorResponse.safeParse(body).success).toBe(true);
    expect(Object.keys(body)).toEqual(["error"]);
    expect(Object.keys(body.error).sort()).toEqual(["code", "message"]);
    expect(body.error).toEqual({ code: "NOT_FOUND", message: expect.stringMatching(/\S/) });
  });
}
