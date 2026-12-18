import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { UserSchema } from "@/lib/supabase/user-schema";

export function adminBusinesses(client: SupabaseClient<UserSchema>) {
  return client.rpc("admin_overview");
}

export function adminPoints(client: SupabaseClient<UserSchema>) {
  return client.from("access_points").select("id,business_id,label,visit_type,active,created_at")
    .order("created_at", { ascending: false }).order("id").limit(100);
}

export async function adminSubscriptions(client: SupabaseClient<UserSchema>) {
  const overview = await adminBusinesses(client);
  if (overview.error) return { error: overview.error, data: null };
  const [subscriptions, transactions] = await Promise.all([
    client.from("business_subscriptions").select("id,business_id,plan_id,status,activated_at,expires_at")
      .order("activated_at", { ascending: false }).limit(100),
    client.from("subscription_transactions").select("id,business_id,plan_id,amount,status,created_at")
      .order("created_at", { ascending: false }).limit(100),
  ]);
  if (subscriptions.error) return { error: subscriptions.error, data: null };
  if (transactions.error) return { error: transactions.error, data: null };
  return { error: null, data: { subscriptions: subscriptions.data.map((row) => ({
    id: row.id, businessId: row.business_id, planId: row.plan_id, status: row.status,
    activatedAt: row.activated_at, expiresAt: row.expires_at,
  })), transactions: transactions.data.map((row) => ({
    id: row.id, businessId: row.business_id, planId: row.plan_id, status: row.status,
    amount: row.amount, createdAt: row.created_at, isSimulation: true,
  })), businesses: overview.data.map(({ id, name }) => ({ id, name })) } };
}
