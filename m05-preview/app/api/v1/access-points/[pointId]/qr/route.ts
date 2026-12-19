import QRCode from "qrcode";
import { NextRequest } from "next/server";

import { apiError } from "@/lib/api";
import { assertBusinessAccess, requireSession } from "@/lib/api-auth";
import { AppError } from "@/lib/errors";
import { getAccessPointById } from "@/services/access-point.service";

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "titik-akses";
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pointId: string }> },
) {
  try {
    const session = await requireSession();
    const { pointId } = await params;
    const point = getAccessPointById(pointId);

    if (!point) {
      throw new AppError("NOT_FOUND", "Titik akses tidak ditemukan.", 404);
    }

    assertBusinessAccess(session, point.businessId);

    const format = request.nextUrl.searchParams.get("format") ?? "svg";
    const download = request.nextUrl.searchParams.get("download") === "1";
    const filename = `tapreview-${slugify(point.label)}`;

    if (format === "png") {
      const buffer = await QRCode.toBuffer(point.publicUrl, {
        type: "png",
        errorCorrectionLevel: "M",
        margin: 4,
        width: 1024,
        color: { dark: "#0F172A", light: "#FFFFFF" },
      });

      return new Response(new Uint8Array(buffer), {
        status: 200,
        headers: {
          "content-type": "image/png",
          "cache-control": "no-store",
          ...(download
            ? {
                "content-disposition": `attachment; filename="${filename}.png"`,
              }
            : {}),
        },
      });
    }

    if (format !== "svg") {
      throw new AppError(
        "VALIDATION_ERROR",
        "Format QR harus svg atau png.",
        422,
      );
    }

    const svg = await QRCode.toString(point.publicUrl, {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 4,
      width: 512,
      color: { dark: "#0F172A", light: "#FFFFFF" },
    });

    return new Response(svg, {
      status: 200,
      headers: {
        "content-type": "image/svg+xml; charset=utf-8",
        "cache-control": "no-store",
        ...(download
          ? {
              "content-disposition": `attachment; filename="${filename}.svg"`,
            }
          : {}),
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
