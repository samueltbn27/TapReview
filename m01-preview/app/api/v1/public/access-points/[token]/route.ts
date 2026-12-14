import { mockResolve } from "@/lib/customer/mock";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return mockResolve(token);
}
