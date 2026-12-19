import { CustomerFeedback } from "@/components/customer/customer-feedback";

export const metadata = { title: "Umpan balik pelanggan · TapReview" };

export default async function FeedbackPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <CustomerFeedback key={token} token={token} />;
}
