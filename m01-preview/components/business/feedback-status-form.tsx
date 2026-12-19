"use client";

import { useActionState } from "react";
import { changeFeedbackStatus } from "@/app/dashboard/actions";
import { inputClass } from "@/components/business/auth-form";
import { MutationNotice } from "@/components/business/panel";
import { Button } from "@/components/ui/button";
import { feedbackStates } from "@/lib/auth/forms";

export function FeedbackStatusForm({ feedbackId, status }: {
  feedbackId: string;
  status: (typeof feedbackStates)[number]["value"];
}) {
  const [notice, action, pending] = useActionState(changeFeedbackStatus, null);
  const saved = feedbackStates.find(({ value }) => value === status)?.label;

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="feedbackId" value={feedbackId} />
      <p className="text-sm text-slate-600">Status tersimpan: {saved}</p>
      <fieldset disabled={pending} className="flex flex-wrap items-end gap-2">
        <label className="space-y-1 text-sm font-medium">
          <span>Status tindak lanjut</span>
          <select key={status} name="status" className={inputClass} defaultValue={status}>
            {feedbackStates.map(({ value, label }) => <option value={value} key={value}>{label}</option>)}
          </select>
        </label>
        <Button type="submit" variant="outline">{pending ? "Menyimpan…" : "Simpan status"}</Button>
      </fieldset>
      <MutationNotice value={notice ?? undefined} />
    </form>
  );
}
