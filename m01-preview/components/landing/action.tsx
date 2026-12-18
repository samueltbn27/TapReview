import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";
import { clsx } from "clsx";

type ActionProps = ComponentProps<typeof Link> & {
  variant?: "primary" | "outline" | "ghost" | "light";
  size?: "default" | "compact";
  arrow?: boolean;
};

export function Action({ variant = "primary", size, arrow, className, children, href, ...props }: ActionProps) {
  const style = clsx("button", `button-${variant}`, size === "compact" && "button-compact", className);
  const content = <>{children}{arrow && <ArrowRight size={17} aria-hidden="true" />}</>;
  if (typeof href === "string" && href.startsWith("#"))
    return <a href={href} className={style} onClick={props.onClick}>{content}</a>;
  return <Link href={href} className={style} {...props}>{content}</Link>;
}
