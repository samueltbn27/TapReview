import type { NextRequest } from "next/server";
import { authorizeBusiness, responseData, responseForRpc } from "@/lib/auth/rest";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ businessId: string }> }) {
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;

  const { data, error } = await access.identity.supabase.from("feedbacks")
    .select("id,access_point_id,visit_type,overall_rating,comment,status,created_at")
    .eq("business_id", businessId).order("created_at", { ascending: false }).order("id").limit(50);
  if (error) return responseForRpc(error);

  return responseData(data.map((feedback) => ({
    id: feedback.id,
    accessPointId: feedback.access_point_id,
    visitType: feedback.visit_type,
    overallRating: feedback.overall_rating,
    comment: feedback.comment,
    status: feedback.status,
    createdAt: feedback.created_at,
  })));
}
