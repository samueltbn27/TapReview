"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/identity";

export async function changeBusinessStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().safeParse(formData.get("businessId"));
  const status = z.enum(["active", "suspended"]).safeParse(formData.get("status"));
  if (!id.success || !status.success || formData.get("confirm") !== "on") redirect("/admin/businesses?pesan=masukan");
  const { error } = await supabase.rpc("admin_set_business_status", { p_business_id: id.data, p_status: status.data });
  redirect(error ? "/admin/businesses?pesan=gagal" : "/admin/businesses?pesan=sukses");
}

export async function disablePoint(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().safeParse(formData.get("pointId"));
  if (!id.success || formData.get("confirm") !== "on") redirect("/admin/access-points?pesan=masukan");
  const { error } = await supabase.rpc("admin_disable_access_point", { p_access_point_id: id.data });
  redirect(error ? "/admin/access-points?pesan=gagal" : "/admin/access-points?pesan=sukses");
}
