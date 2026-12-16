"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { FeedbackFilters, FeedbackList } from "@/components/business/feedback-ui";
import { getFeedbacks, updateFeedbackStatus } from "@/services/business-service";
import type { Feedback } from "@/types/business";

const BUSINESS_ID = "demo-business-001";

export default function InboxPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [visitTypeFilter, setVisitTypeFilter] = useState("all");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getFeedbacks(BUSINESS_ID, { pageSize: 100 });
        if (active) setFeedbacks(res.data);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleStatusChange(id: string, status: Feedback["status"]) {
    const previous = feedbacks;
    setFeedbacks((list) => list.map((f) => (f.id === id ? { ...f, status } : f)));
    try {
      await updateFeedbackStatus(BUSINESS_ID, id, status);
    } catch {
      setFeedbacks(previous);
    }
  }

  const filtered = feedbacks.filter((f) => {
    const matchStatus = statusFilter === "all" || f.status === statusFilter;
    const matchVisit = visitTypeFilter === "all" || f.visit_type === visitTypeFilter;
    return matchStatus && matchVisit;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" aria-label="Memuat ulasan" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Inbox Ulasan</h2>
        <p className="text-slate-500">Kelola dan tanggapi ulasan dari pelanggan.</p>
      </div>

      <FeedbackFilters
        status={statusFilter}
        visitType={visitTypeFilter}
        onStatusChange={setStatusFilter}
        onVisitTypeChange={setVisitTypeFilter}
      />

      <p className="text-sm text-slate-500" aria-live="polite">
        {filtered.length} ulasan ditampilkan
      </p>

      <FeedbackList feedbacks={filtered} onStatusChange={handleStatusChange} />
    </div>
  );
}