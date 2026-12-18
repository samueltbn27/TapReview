import { customerFixturesEnabled } from "@/lib/customer/fixture-mode";
import { submitPersistent } from "@/lib/customer/persistent";

export async function POST(request: Request) {
  if (customerFixturesEnabled()) {
    const { mockSubmit } = await import("@/lib/customer/mock");
    return mockSubmit(request);
  }
  return submitPersistent(request);
}
