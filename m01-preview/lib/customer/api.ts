import { accessPointResponse, feedbackResponse, type FeedbackPayload } from "./contract";

export class CustomerApiError extends Error {
  constructor(readonly status: number) {
    super("Permintaan umpan balik gagal.");
  }
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export async function resolveAccess(token: string, signal: AbortSignal) {
  const response = await fetch(`${basePath}/api/v1/public/access-points/${encodeURIComponent(token)}`, {
    cache: "no-store",
    signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]),
  });
  if (!response.ok) throw new CustomerApiError(response.status);
  return accessPointResponse.parse(await response.json()).data;
}

export async function submitFeedback(payload: FeedbackPayload) {
  const response = await fetch(`${basePath}/api/v1/public/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status !== 200 && response.status !== 201) throw new CustomerApiError(response.status);
  return feedbackResponse.parse(await response.json()).data;
}
