import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Action } from "@/components/landing/action";
import { Brand } from "@/components/landing/brand";
import { accessPages, type AccessPage } from "@/config/site";

type Props = { params: Promise<{ tujuan: string }> };

function getAccessPage(tujuan: string) {
  if (!Object.hasOwn(accessPages, tujuan)) notFound();
  return accessPages[tujuan as AccessPage];
}

export function generateStaticParams() {
  return Object.keys(accessPages).map((tujuan) => ({ tujuan }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tujuan } = await params;
  const page = getAccessPage(tujuan);
  return { title: page.title, description: page.message, robots: { index: false, follow: true } };
}

export default async function AccessFallback({ params }: Props) {
  const { tujuan } = await params;
  const page = getAccessPage(tujuan);

  return (
    <div className="access-page container-shell">
      <header><Brand /></header>
      <main className="access-panel">
        <p className="eyebrow">TapReview · Prototipe</p>
        <h1>{page.title}</h1>
        <p>{page.message}</p>
        <Action href={page.nextHref} arrow>{page.nextLabel}</Action>
      </main>
    </div>
  );
}
