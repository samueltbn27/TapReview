import { randomUUID } from "node:crypto";
import { feedbackPayload, MAX_BODY_BYTES, type ApiErrorResponse, type CustomerAccess, type Receipt } from "./contract";

const id = (number: number) => `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`;
const business = {
  name: "Kopi Sela",
  googleReviewUrl: "https://search.google.com/local/writereview?placeid=tapreview-demo",
};
const menus = [
  { id: id(101), name: "Es Kopi Susu Sela", category: "Kopi" },
  { id: id(102), name: "Americano", category: "Kopi" },
  { id: id(103), name: "Matcha Latte", category: "Non-kopi" },
  { id: id(104), name: "Kroisan Mentega", category: "Pastri" },
  { id: id(105), name: "Roti Kayu Manis", category: "Pastri" },
];
const archivedMenu = { id: id(199), name: "Espresso Jeruk", category: "Kopi" };

const dineIn: CustomerAccess = {
  business,
  accessPoint: { label: "Meja 04", visitType: "dine_in" },
  aspects: ["Makanan dan minuman", "Pelayanan", "Kebersihan", "Kenyamanan", "Harga"]
    .map((label, index) => ({ id: id(index + 1), label })),
  menus,
  isFixture: true,
};
const takeaway: CustomerAccess = {
  business,
  accessPoint: { label: "Konter bawa pulang", visitType: "takeaway" },
  aspects: ["Makanan dan minuman", "Pelayanan", "Kemasan", "Harga"]
    .map((label, index) => ({ id: id(index + 21), label })),
  menus,
  isFixture: true,
};
type Fixture = { point: CustomerAccess; inactive?: boolean; suspended?: boolean; archivedMenus?: string[] };
const fixtures = new Map<string, Fixture>([
  ["demo-dine-in", {
    point: { ...dineIn, menus: [...menus, archivedMenu] },
    archivedMenus: [archivedMenu.id],
  }],
  ["demo-takeaway", { point: takeaway }],
  ["demo-nonaktif", { point: dineIn, inactive: true }],
  ["demo-bisnis-ditangguhkan", { point: dineIn, suspended: true }],
  ["demo-tanpa-menu", { point: {
    ...takeaway,
    business: { name: "Kedai Teduh", googleReviewUrl: null },
    menus: [],
  } }],
  ["demo-bisnis-lain", { point: {
    ...dineIn,
    business: { name: "Kedai Teduh", googleReviewUrl: null },
    aspects: dineIn.aspects.map((aspect, index) => ({ ...aspect, id: id(index + 31) })),
    menus: [{ id: id(201), name: "Teh Melati", category: "Minuman" }],
  } }],
]);
const headers = { "Cache-Control": "no-store" };
const records = new Map<string, { canonical: string; receipt: Receipt }>();

function error(status: number, code: string, message: string, fieldErrors?: Record<string, string>) {
  const body: ApiErrorResponse = { error: { code, message, fieldErrors } };
  return Response.json(body, { status, headers });
}

function unavailable() {
  return error(404, "NOT_FOUND", "Tautan umpan balik tidak tersedia.");
}

function invalid(fieldErrors?: Record<string, string>) {
  return error(422, "VALIDATION_ERROR", "Periksa isian umpan balik.", fieldErrors);
}

function publicPoint(token: string) {
  const fixture = fixtures.get(token);
  if (!fixture || fixture.inactive || fixture.suspended) return undefined;
  const { point, archivedMenus } = fixture;
  return { ...point, menus: point.menus.filter(({ id }) => !archivedMenus?.includes(id)) };
}

export function mockResolve(token: string) {
  const point = process.env.TAPREVIEW_MOCK === "1" ? publicPoint(token) : undefined;
  return point ? Response.json({ data: point }, { headers }) : unavailable();
}

async function readBoundedJson(request: Request): Promise<unknown> {
  if (!request.body) throw new Error("Missing body");
  const decoder = new TextDecoder();
  const reader = request.body.getReader();
  let size = 0;
  let raw = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new RangeError("Body too large");
      }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    return JSON.parse(raw);
  } finally {
    reader.releaseLock();
  }
}

export async function mockSubmit(request: Request) {
  if (process.env.TAPREVIEW_MOCK !== "1") return unavailable();
  let body: unknown;
  try {
    body = await readBoundedJson(request);
  } catch (cause) {
    return cause instanceof RangeError ? error(413, "BODY_TOO_LARGE", "Ukuran kiriman terlalu besar.") : invalid();
  }
  const parsed = feedbackPayload.safeParse(body);
  if (!parsed.success) {
    return invalid(Object.fromEntries(parsed.error.issues.map((issue) => [
      String(issue.path[0] ?? "form"), "INVALID_VALUE",
    ])));
  }

  const payload = parsed.data;
  const point = publicPoint(payload.accessToken);
  if (!point) return unavailable();
  const key = `${payload.accessToken}:${payload.submissionKey}`;
  const canonical = JSON.stringify({
    ...payload,
    comment: payload.comment || undefined,
    aspectRatings: [...payload.aspectRatings].sort((a, b) => a.aspectId.localeCompare(b.aspectId)),
    menuRatings: [...payload.menuRatings].sort((a, b) => a.menuId.localeCompare(b.menuId)),
  });
  const existing = records.get(key);
  if (existing) {
    return existing.canonical === canonical
      ? Response.json({ data: existing.receipt }, { headers })
      : error(409, "IDEMPOTENCY_MISMATCH", "Kunci pengiriman sudah digunakan.");
  }

  const aspectIds = new Set(payload.aspectRatings.map(({ aspectId }) => aspectId));
  const menuIds = new Set(payload.menuRatings.map(({ menuId }) => menuId));
  if (aspectIds.size !== payload.aspectRatings.length || aspectIds.size !== point.aspects.length ||
      point.aspects.some(({ id }) => !aspectIds.has(id))) {
    return invalid({ aspectRatings: "INVALID_ASPECTS" });
  }
  const activeMenuIds = new Set(point.menus.map(({ id }) => id));
  if (menuIds.size !== payload.menuRatings.length || [...menuIds].some((menuId) => !activeMenuIds.has(menuId))) {
    return invalid({ menuRatings: "INVALID_MENUS" });
  }
  const receipt = { feedbackId: randomUUID(), submittedAt: new Date().toISOString() };
  records.set(key, { canonical, receipt });
  return Response.json({ data: receipt }, { status: 201, headers });
}
