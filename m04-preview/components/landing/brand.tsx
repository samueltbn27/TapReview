import Link from "next/link";
import { AudioLines } from "lucide-react";
import { site } from "@/config/site";

export function Brand({ href = "/#beranda" }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="TapReview — Beranda">
      <span className="brand-symbol"><AudioLines size={21} strokeWidth={2.5} aria-hidden="true" /></span>
      <span>{site.name}</span>
    </Link>
  );
}
