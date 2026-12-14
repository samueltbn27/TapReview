import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={twMerge("min-h-32 w-full resize-y rounded-xl border border-[#CBD5E1] bg-white px-3 py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]", className)}
      {...props}
    />
  );
}
