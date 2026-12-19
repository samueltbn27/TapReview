export interface M03Config {
  host: string;
  port: number;
  supabaseUrl: string;
  supabasePublishableKey: string;
  supabaseSecretKey: string;
  siteOrigin: string | null;
  subscriptionPreviewEnabled: boolean;
}

export function loadConfig(): M03Config {
  const host = process.env.M03_HOST?.trim() || "127.0.0.1";
  const parsedPort = Number(process.env.M03_PORT ?? "4003");
  const port = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535 ? parsedPort : 4003;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || "";
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY?.trim() || "";

  let siteOrigin: string | null = null;
  const rawSite = process.env.TAPREVIEW_SITE_URL?.trim();
  if (rawSite) {
    try {
      siteOrigin = new URL(rawSite).origin;
    } catch {
      siteOrigin = null;
    }
  }

  return {
    host,
    port,
    supabaseUrl,
    supabasePublishableKey,
    supabaseSecretKey,
    siteOrigin,
    subscriptionPreviewEnabled: process.env.TAPREVIEW_SUBSCRIPTION_PREVIEW === "1",
  };
}

export const PUBLIC_LIMIT_WINDOW_SECONDS = 60;
export const PUBLIC_RATE_LIMITS = {
  resolve: { total: 1200, point: 180 },
  submit: { total: 600, point: 60 },
} as const;
