import { redirect } from "next/navigation";
import { pricingHref } from "@/config/site";

export default function PricingPage() {
  redirect(pricingHref);
}
