import { mockResolve } from "@/lib/customer/mock";
import { resolvePersistent } from "@/lib/customer/persistent";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (process.env.TAPREVIEW_MOCK === "1" && !process.env.VERCEL_ENV) return mockResolve(token);
  return resolvePersistent(token);
}
