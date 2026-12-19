import Link from "next/link";

export default function SubscriptionLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-6">
    <Link href="/dashboard/subscription" className="font-semibold text-teal-800 underline">Langganan TapReview</Link>
    {children}
  </main>;
}
