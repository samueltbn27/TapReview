import { CustomerFeedback } from "@/components/customer/customer-feedback";

export default async function FeedbackPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <CustomerFeedback key={token} token={token} />;
}
