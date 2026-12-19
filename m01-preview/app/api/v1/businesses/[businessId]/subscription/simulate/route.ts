import type { NextRequest } from "next/server";
import { authorizeBusiness, mutationOriginAllowed, readJson, responseData, responseError, responseForRpc } from "@/lib/auth/rest";
import { simulateSubscription, simulationEnabled, simulationInput } from "@/lib/subscription/simulation";

export async function POST(request: NextRequest, { params }: { params: Promise<{ businessId: string }> }) {
  if (!simulationEnabled()) return responseError(404, "NOT_FOUND", "Simulasi langganan tidak tersedia.");
  if (!mutationOriginAllowed(request)) return responseError(403, "FORBIDDEN", "Asal permintaan tidak diizinkan.");
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;
  const json = await readJson(request);
  if (json.response) return json.response;
  const body = simulationInput.safeParse(json.data);
  if (!body.success) return responseError(422, "VALIDATION_ERROR", "Periksa isian simulasi.");
  const { data, error } = await simulateSubscription(businessId, access.identity.user.id, body.data);
  return error ? responseForRpc(error) : responseData(data);
}
