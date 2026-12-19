"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { getAvailablePlan } from "@/config/plans";
import { pricingHref } from "@/config/site";
import { getPaidPlan, isPaymentMethod, isVirtualAccountBank } from "@/config/subscription";
import { createPreviewSession, getPreviewSession, getPreviewSubscriptionService, type PreviewPayment } from "@/lib/subscription-preview";

function readBusinessProfile(form: FormData) {
  const email = form.get("email");
  const business = form.get("businessName");
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "Masukkan email bisnis yang valid.";
  }
  if (typeof business !== "string" || business.trim().length < 2 || business.trim().length > 100) {
    return "Masukkan nama bisnis antara 2 dan 100 karakter.";
  }

  return { email: email.trim(), businessName: business.trim() };
}

export async function registerPreview(_previous: string | null, form: FormData) {
  if (!getAvailablePlan("free")) redirect(pricingHref);
  const profile = readBusinessProfile(form);
  if (typeof profile === "string") return profile;

  const session = await createPreviewSession({ ...profile, freeActive: false });
  await getPreviewSubscriptionService(session).onboardMerchant();
  redirect("/subscription/merchant");
}

export async function beginPreviewPayment(planId: string, _previous: string | null, form: FormData) {
  const plan = getPaidPlan(planId);
  if (!plan) redirect(pricingHref);

  const profile = readBusinessProfile(form);
  if (typeof profile === "string") return profile;

  const method = form.get("paymentMethod");
  if (!isPaymentMethod(method)) return "Pilih salah satu metode pembayaran simulasi.";
  const bankInput = form.get("virtualAccountBank");
  const bank = method === "bank" && isVirtualAccountBank(bankInput) ? bankInput : undefined;
  if (method === "bank" && !bank) return "Pilih bank untuk Virtual Account.";

  const session = await getPreviewSession();
  const current = session?.payment;
  const sameProfile = session?.email === profile.email && session.businessName === profile.businessName;
  if (sameProfile && current?.planId === plan.id && current.amount === plan.monthlyPrice && current.method === method && current.bank === bank) {
    if (current.status === "succeeded") redirect(`/subscription/success?ref=${current.reference}`);
    if (current.status === "pending") redirect(`/subscription/payment?ref=${current.reference}`);
  }

  const reference = randomUUID();
  const payment: PreviewPayment = { reference, planId: plan.id, amount: plan.monthlyPrice, method, bank, status: "pending" };
  if (sameProfile) {
    session.payment = payment;
  } else {
    await createPreviewSession({ ...profile, freeActive: false, payment });
  }
  redirect(`/subscription/payment?ref=${reference}`);
}

export async function finishPreviewPayment(reference: string, outcome: "succeeded" | "failed" | "cancelled") {
  const payment = (await getPreviewSession())?.payment;
  if (!payment || payment.reference !== reference || !getPaidPlan(payment.planId)) redirect(pricingHref);

  if (payment.status === "pending" && ["succeeded", "failed", "cancelled"].includes(outcome)) {
    payment.status = outcome;
  }

  redirect(`/subscription/${payment.status === "succeeded" ? "success" : "payment"}?ref=${reference}`);
}
