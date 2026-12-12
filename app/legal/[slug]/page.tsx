import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalArticle } from "@/components/legal-article";
import { LEGAL, legalDoc } from "@/lib/legal";

export function generateStaticParams() {
  return LEGAL.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = legalDoc(slug);
  return { title: doc?.titleEn ?? "Legal", description: doc?.en[0] };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = legalDoc(slug);
  if (!doc) notFound();
  return <LegalArticle slug={doc.slug} />;
}
