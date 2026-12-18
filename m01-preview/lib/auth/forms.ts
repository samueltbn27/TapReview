import { z } from "zod";

export const credentials = z.object({
  email: z.email().max(254),
  password: z.string().min(8).max(128),
});

export const businessName = z.string().trim().min(2).max(100);
export const menuInput = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.string().trim().max(80),
});
export const pointInput = z.object({
  label: z.string().trim().min(1).max(80),
  visitType: z.enum(["dine_in", "takeaway"]),
});
export const feedbackStatusInput = z.object({
  feedbackId: z.uuid(),
  status: z.enum(["new", "reviewed", "resolved"]),
});
export const feedbackStates = [
  { value: "new", label: "Baru" },
  { value: "reviewed", label: "Sudah dibaca" },
  { value: "resolved", label: "Selesai" },
] as const;
