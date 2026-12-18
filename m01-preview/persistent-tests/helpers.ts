import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import { feedbackPayload, type CustomerAccess } from "../lib/customer/contract";

export const origin = "http://127.0.0.1:3143";
const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://invalid.test");
const database = new URL(process.env.TAPREVIEW_TEST_DATABASE_URL ?? "postgres://invalid.test");
assert.equal(supabase.origin, "http://127.0.0.1:55321");
assert.equal(database.hostname, "127.0.0.1");
assert.equal(database.port, "55322");
const options = { auth: { persistSession: false, autoRefreshToken: false } };

export const service = () => createClient(supabase.origin, process.env.SUPABASE_SECRET_KEY!, options);
export const userClient = () => createClient(supabase.origin, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, options);
export const syntheticIdentity = () => ({
  email: `tapreview-gate03-${randomUUID()}@example.com`,
  password: `TapReview-${randomUUID()}!`,
});

export function sql(statement: string) {
  return execFileSync("psql", ["-X", "-v", "ON_ERROR_STOP=1", "-qAt"], {
    input: statement + "\n", encoding: "utf8", timeout: 15_000,
    env: {
      ...process.env, PGHOST: database.hostname, PGPORT: database.port,
      PGUSER: decodeURIComponent(database.username),
      PGPASSWORD: decodeURIComponent(database.password),
      PGDATABASE: database.pathname.slice(1),
    },
    stdio: ["pipe", "pipe", "pipe"],
  }).trim();
}

export async function createUser() {
  const identity = syntheticIdentity();
  const created = await service().auth.admin.createUser({ ...identity, email_confirm: true });
  if (created.error || !created.data.user) throw Error("Akun sintetis gagal dibuat.");
  const client = userClient();
  const result = await client.auth.signInWithPassword(identity);
  if (result.error) throw Error("Akun sintetis gagal masuk.");
  return { identity, client, id: created.data.user.id };
}

export async function onboard(client: ReturnType<typeof userClient>, name: string) {
  const { data, error } = await client.rpc("onboard_merchant", {
    p_display_name: name, p_business_name: name, p_category: "Kafe",
  });
  if (error || !data?.businessId) throw Error("Onboarding gagal: " + error?.code);
  return data.businessId as string;
}

export function payloadFor(point: CustomerAccess, token: string, rating: 1 | 5) {
  return feedbackPayload.parse({
    accessToken: token,
    submissionKey: randomUUID(),
    overallRating: rating,
    aspectRatings: point.aspects.map(({ id }) => ({ aspectId: id, rating })),
    menuRatings: point.menus.slice(0, 1).map(({ id }) => ({ menuId: id, rating })),
    comment: "Masukan uji Gate 03.",
  });
}
