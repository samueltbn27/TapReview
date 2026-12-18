import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";
import { clsx } from "clsx";

type ActionProps = ComponentProps<typeof Link> & {
  variant?: "primary" | "outline" | "ghost" | "light";
  size?: "default" | "compact";
  arrow?: boolean;
};

export function Action({ variant = "primary", size, arrow, className, children, ...props }: ActionProps) {
  return <Link className={clsx("button", `button-${variant}`, size === "compact" && "button-compact", className)} {...props}>
    {children}
    {arrow && <ArrowRight size={17} aria-hidden="true" />}
  </Link>;
}
