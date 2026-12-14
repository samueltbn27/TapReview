import { z } from "zod";

export const COMMENT_LIMIT = 1000;
export const MAX_BODY_BYTES = 64 * 1024;
export const ratings = [1, 2, 3, 4, 5] as const;
export type Rating = (typeof ratings)[number];

const rating = z.literal(ratings);
const publicLabel = z.string().trim().min(1);
const option = z.object({ id: z.uuid(), label: publicLabel });
const menu = z.object({ id: z.uuid(), name: publicLabel, category: z.string().nullish() });
const uniqueIds = (entries: { id: string }[]) =>
  new Set(entries.map(({ id }) => id.toLowerCase())).size === entries.length;

// Provisional wire shape for GET. Map the agreed response here at integration.
export const accessPointResponse = z.object({
  data: z.object({
    business: z.object({
      name: publicLabel,
      googleReviewUrl: z.string().nullish(),
      logoUrl: z.string().nullish().catch(undefined),
    }),
    accessPoint: z.object({
      label: publicLabel,
      visitType: z.enum(["dine_in", "takeaway"]),
    }),
    aspects: z.array(option).refine(uniqueIds, "ID aspek harus unik."),
    menus: z.array(menu).refine(uniqueIds, "ID menu harus unik."),
    isFixture: z.boolean().optional(),
  }),
});

export type CustomerAccess = z.infer<typeof accessPointResponse>["data"];

export const feedbackPayload = z.strictObject({
  accessToken: z.string().min(1).max(256),
  submissionKey: z.uuid(),
  overallRating: rating,
  aspectRatings: z.array(z.strictObject({ aspectId: z.uuid(), rating })),
  menuRatings: z.array(z.strictObject({ menuId: z.uuid(), rating })),
  comment: z.string().trim().max(COMMENT_LIMIT).optional(),
});

export type FeedbackPayload = z.infer<typeof feedbackPayload>;

export const feedbackResponse = z.object({
  data: z.object({ feedbackId: z.uuid(), submittedAt: z.iso.datetime({ offset: true }) }),
});

export type Receipt = z.infer<typeof feedbackResponse>["data"];

function publicHttpsUrl(value: string | null | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port ? url : undefined;
  } catch {
    return undefined;
  }
}

export function businessLogoUrl(value: string | null | undefined) {
  return publicHttpsUrl(value)?.href;
}

export function googleReviewLink(value: string | null | undefined) {
  const url = publicHttpsUrl(value);
  if (!url) return undefined;
  const accepted =
    (url.hostname === "search.google.com" && url.pathname === "/local/writereview") ||
    (url.hostname === "g.page" && /^\/[^/]+\/review\/?$/.test(url.pathname));
  return accepted ? url.href : undefined;
}
