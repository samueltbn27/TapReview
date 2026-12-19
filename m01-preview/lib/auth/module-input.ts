import { z } from "zod";
import { businessLogoUrl, googleReviewLink } from "@/lib/customer/contract";

function optionalUrl(normalize: (value: string) => string | undefined) {
  return z.string().trim().max(2048)
    .refine((value) => !value || Boolean(normalize(value)), "URL HTTPS tidak valid.")
    .transform((value) => (value ? normalize(value) ?? null : null));
}

export const profileInput = z.strictObject({
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().max(80).transform((v) => v || null),
  logoUrl: optionalUrl(businessLogoUrl),
  googleReviewUrl: optionalUrl(googleReviewLink),
});

export function periodStart(period: string | null | undefined) {
  const days = period === "7" ? 7 : period === "30" ? 30 : 0;
  return days ? new Date(Date.now() - days * 86_400_000).toISOString() : undefined;
}
