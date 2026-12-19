import { planCatalog } from "@/config/plans";

export const dynamic = "force-static";

export function GET() {
  return Response.json({ data: planCatalog });
}
