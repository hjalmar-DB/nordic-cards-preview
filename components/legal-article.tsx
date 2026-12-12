"use client";

import { useI18n } from "@/components/i18n";
import { legalDoc, type LegalSlug } from "@/lib/legal";

export function LegalArticle({ slug }: { slug: LegalSlug }) {
  const { locale, t } = useI18n();
  const doc = legalDoc(slug);
  if (!doc) return null;
  const paragraphs = locale === "is" ? doc.is : doc.en;
  const title = locale === "is" ? doc.titleIs : doc.titleEn;
  return (
    <article className="wrap page max-w-3xl">
      <p className="eyebrow">{t("legalKicker")}</p>
      <h1 className="text-5xl">{title}</h1>
      <p className="text-sm text-muted">{t("updated")}</p>
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 32)}>{paragraph}</p>
      ))}
    </article>
  );
}
