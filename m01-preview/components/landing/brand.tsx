import Link from "next/link";
import { AudioLines } from "lucide-react";
import type { MouseEventHandler } from "react";
import { site } from "@/config/site";

export function Brand({ href = "/#beranda", onClick }: { href?: string; onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  const BrandLink = href.startsWith("#") ? "a" : Link;

  return (
    <BrandLink href={href} className="brand" aria-label="TapReview - Beranda" onClick={onClick}>
      <span className="brand-symbol"><AudioLines size={21} strokeWidth={2.5} aria-hidden="true" /></span>
      <span>{site.name}</span>
    </BrandLink>
  );
}
