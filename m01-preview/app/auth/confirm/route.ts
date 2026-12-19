import { merchantDestination } from "@/lib/subscription/selection";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createUserClient } from "@/lib/supabase/server-user";
import { onboardingSuggestion, onboardMerchant } from "@/lib/auth/merchant";

export async function GET(request: NextRequest) {
  const hash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const supabase = await createUserClient();
  if (supabase && hash && (type === "email" || type === "signup")) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: hash });
    if (!error && data.user) {
      const name = onboardingSuggestion(data.user.user_metadata);
      if (name) {
        const onboarding = await onboardMerchant(supabase, name);
        if (onboarding.error) redirect("/dashboard?pesan=gagal");
      }
      redirect(merchantDestination(request.nextUrl.searchParams.get("plan")));
    }
  }
  redirect("/login?pesan=tautan");
}
