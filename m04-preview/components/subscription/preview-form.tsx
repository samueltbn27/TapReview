"use client";

import { useActionState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

type PreviewAction = (previous: string | null, form: FormData) => Promise<string | null>;

export function PreviewForm({ submitAction, submitLabel, children }: {
  submitAction: PreviewAction;
  submitLabel: string;
  children: ReactNode;
}) {
  const [error, action, pending] = useActionState(submitAction, null);

  return (
    <form action={action} className="subscription-form" aria-busy={pending}>
      {children}
      {error && <p className="subscription-error" role="alert">{error}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Memproses…" : submitLabel}</Button>
    </form>
  );
}
