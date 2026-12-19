import { z } from "zod";

export const COMMENT_LIMIT = 1000;
export const MAX_PUBLIC_BODY_BYTES = 64 * 1024;
export const MAX_PRIVATE_BODY_BYTES = 16 * 1024;
export const RATINGS = [1, 2, 3, 4, 5] as const;

const rating = z.literal(RATINGS);
const publicLabel = z.string().trim().min(1);
const option = z.object({ id: z.uuid(), label: publicLabel });
const menuItem = z.object({ id: z.uuid(), name: publicLabel, category: z.string().nullish() });
const uniqueIds = (entries: { id: string }[]) =>
  new Set(entries.map(({ id }) => id.toLowerCase())).size === entries.length;

export const uuidSchema = z.uuid();

export const accessPointResponse = z.object({
  data: z.object({
    business: z.object({
      name: publicLabel,
      googleReviewUrl: z.string().nullable(),
      logoUrl: z.string().nullish().catch(undefined),
    }),
    accessPoint: z.object({
      label: publicLabel,
      visitType: z.enum(["dine_in", "takeaway"]),
    }),
    aspects: z.array(option).refine(uniqueIds, "ID aspek harus unik."),
    menus: z.array(menuItem).refine(uniqueIds, "ID menu harus unik."),
  }),
});

export const feedbackPayload = z.strictObject({
  accessToken: z.string().min(1).max(256),
  submissionKey: z.uuid(),
  overallRating: rating,
  aspectRatings: z.array(z.strictObject({ aspectId: z.uuid(), rating })),
  menuRatings: z.array(z.strictObject({ menuId: z.uuid(), rating })),
  comment: z.string().trim().max(COMMENT_LIMIT).optional(),
});

export const feedbackResponse = z.object({
  data: z.object({
    feedbackId: z.uuid(),
    submittedAt: z.iso.datetime({ offset: true }),
  }),
});

export const apiErrorResponse = z.object({
  error: z.object({
    code: publicLabel,
    message: publicLabel,
    fieldErrors: z.record(z.string(), z.string()).optional(),
  }),
});

export const onboardInput = z.strictObject({
  displayName: z.string().trim().min(1).max(100),
  businessName: z.string().trim().min(1).max(120),
  category: z.string().trim().max(80).nullish(),
});

export const businessProfileInput = z.strictObject({
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().max(80).nullable().optional().default(null),
  googleReviewUrl: z.string().trim().max(2048).nullable().optional().default(null),
  logoUrl: z.string().trim().max(2048).nullable().optional().default(null),
});

export const createMenuInput = z.strictObject({
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().max(80).nullable().optional().default(null),
});

export const updateMenuInput = z.strictObject({
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().max(80).nullable().optional().default(null),
  active: z.boolean(),
});

export const createAccessPointInput = z.strictObject({
  label: z.string().trim().min(1).max(120),
  visitType: z.enum(["dine_in", "takeaway"]),
});

export const updateAccessPointInput = z.strictObject({
  label: z.string().trim().min(1).max(120).optional(),
  visitType: z.enum(["dine_in", "takeaway"]).optional(),
  active: z.boolean(),
});

export const feedbackStatusInput = z.strictObject({
  status: z.enum(["new", "reviewed", "resolved"]),
});

export const switchSubscriptionInput = z.strictObject({
  planId: z.literal("free"),
});

export const simulateSubscriptionInput = z.strictObject({
  planId: z.enum(["pro", "business"]),
  outcome: z.enum(["pending", "success", "failed", "cancelled"]),
  reference: z.uuid(),
  method: z.enum(["qris_demo", "va_demo", "ewallet_demo"]),
});

export const adminBusinessStatusInput = z.strictObject({
  status: z.enum(["active", "suspended"]),
});

function publicHttpsUrl(value: string | null | undefined): URL | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port ? url : undefined;
  } catch {
    return undefined;
  }
}

export function businessLogoUrl(value: string | null | undefined): string | undefined {
  return publicHttpsUrl(value)?.href;
}

export function googleReviewLink(value: string | null | undefined): string | undefined {
  const url = publicHttpsUrl(value);
  if (!url) return undefined;
  const accepted =
    (url.hostname === "search.google.com" && url.pathname === "/local/writereview") ||
    (url.hostname === "g.page" && /^\/[^/]+\/review\/?$/.test(url.pathname));
  return accepted ? url.href : undefined;
}
