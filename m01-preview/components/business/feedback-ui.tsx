import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import type { Feedback } from "@/types/business";

export interface FeedbackStatusBadgeProps {
  status: Feedback["status"];
}

export function FeedbackStatusBadge({ status }: FeedbackStatusBadgeProps) {
  const styles = {
    new: { variant: "default" as const, label: "Baru" },
    reviewed: { variant: "secondary" as const, label: "Dinilai" },
    resolved: { variant: "outline" as const, label: "Selesai" },
  };
  const { variant, label } = styles[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export interface FeedbackCardProps {
  feedback: Feedback;
  onStatusChange?: (id: string, status: Feedback["status"]) => void;
}

export function FeedbackCard({ feedback, onStatusChange }: FeedbackCardProps) {
  return (
    <Card className="border-slate-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-lg">
              Ulasan {new Date(feedback.created_at).toLocaleDateString("id-ID")}
            </CardTitle>
            <CardDescription className="mt-1 flex flex-wrap gap-2 text-xs">
              <span>{new Date(feedback.created_at).toLocaleString("id-ID")}</span>
              <span aria-hidden="true">•</span>
              <span>{feedback.visit_type === "dine_in" ? "Dine-in" : "Takeaway"}</span>
              <span aria-hidden="true">•</span>
              <span>
                <span aria-hidden="true">⭐</span> {feedback.overall_rating}/5
              </span>
            </CardDescription>
          </div>
          <FeedbackStatusBadge status={feedback.status} />
        </div>
      </CardHeader>
      {feedback.comment && (
        <CardContent className="pb-3">
          <p className="text-sm text-slate-700 italic">&ldquo;{feedback.comment}&rdquo;</p>
        </CardContent>
      )}
      {onStatusChange && (
        <CardFooter className="border-t pt-3 flex justify-end">
          <div className="flex items-center gap-2">
            <Label htmlFor={`status-${feedback.id}`} className="text-xs font-medium text-slate-600">
              Status
            </Label>
            <select
              id={`status-${feedback.id}`}
              value={feedback.status}
              onChange={(e) => onStatusChange(feedback.id, e.target.value as Feedback["status"])}
              className="h-9 w-32 rounded-md border border-slate-300 bg-white px-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              <option value="new">Baru</option>
              <option value="reviewed">Dinilai</option>
              <option value="resolved">Selesai</option>
            </select>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}

export interface FeedbackFiltersProps {
  status: string;
  visitType: string;
  onStatusChange: (status: string) => void;
  onVisitTypeChange: (visitType: string) => void;
}

export function FeedbackFilters({
  status,
  visitType,
  onStatusChange,
  onVisitTypeChange,
}: FeedbackFiltersProps) {
  return (
    <Card className="border-slate-200 bg-white">
      <CardContent className="pt-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="filter-status" className="mb-1 block text-xs font-medium text-slate-600">
              Filter Status
            </Label>
            <select
              id="filter-status"
              value={status}
              onChange={(e) => onStatusChange(e.target.value)}
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              <option value="all">Semua Status</option>
              <option value="new">Baru</option>
              <option value="reviewed">Dinilai</option>
              <option value="resolved">Selesai</option>
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="filter-visit" className="mb-1 block text-xs font-medium text-slate-600">
              Filter Tipe Kunjungan
            </Label>
            <select
              id="filter-visit"
              value={visitType}
              onChange={(e) => onVisitTypeChange(e.target.value)}
              className="h-9 w-full rounded-md border border-slate-300 bg-white px-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              <option value="all">Semua Tipe</option>
              <option value="dine_in">Dine-in</option>
              <option value="takeaway">Takeaway</option>
            </select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export interface FeedbackListProps {
  feedbacks: Feedback[];
  onStatusChange?: (id: string, status: Feedback["status"]) => void;
}

export function FeedbackList({ feedbacks, onStatusChange }: FeedbackListProps) {
  return (
    <div className="space-y-4">
      {feedbacks.map((feedback) => (
        <FeedbackCard key={feedback.id} feedback={feedback} onStatusChange={onStatusChange} />
      ))}
      {feedbacks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-500">Tidak ada feedback yang sesuai filter</p>
        </div>
      )}
    </div>
  );
}