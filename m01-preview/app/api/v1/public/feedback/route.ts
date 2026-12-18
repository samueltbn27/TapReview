import { mockSubmit } from "@/lib/customer/mock";
import { submitPersistent } from "@/lib/customer/persistent";

export function POST(request: Request) {
  if (process.env.TAPREVIEW_MOCK === "1" && !process.env.VERCEL_ENV) return mockSubmit(request);
  return submitPersistent(request);
}
