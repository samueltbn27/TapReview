import "server-only";

export async function readBoundedJson(request: Request, limit: number) {
  const length = Number(request.headers.get("content-length"));
  if (length > limit) return { kind: "too-large" as const };
  const reader = request.body?.getReader();
  if (!reader) return { kind: "invalid" as const };

  let size = 0;
  let body = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > limit) {
        void reader.cancel().catch(() => {});
        return { kind: "too-large" as const };
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    return { kind: "ok" as const, data: JSON.parse(body + decoder.decode()) as unknown };
  } catch {
    return { kind: "invalid" as const };
  } finally {
    reader.releaseLock();
  }
}
