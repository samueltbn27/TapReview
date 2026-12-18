import "server-only";

export function apiResponse(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function apiFailure(status: number, code: string, message: string) {
  return apiResponse({ error: { code, message } }, status);
}

export function mutationOriginAllowed(request: Request) {
  const origin = request.headers.get("origin");
  return origin === (process.env.TAPREVIEW_SITE_URL
    ? new URL(process.env.TAPREVIEW_SITE_URL).origin
    : new URL(request.url).origin);
}
