import { customerFixturesEnabled } from "@/lib/customer/fixture-mode";
import { resolvePersistent } from "@/lib/customer/persistent";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (customerFixturesEnabled()) {
    const { mockResolve } = await import("@/lib/customer/mock");
    return mockResolve(token);
  }
  return resolvePersistent(token);
}
