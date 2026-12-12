"use client";

import Image from "next/image";
import Link from "next/link";
import { useI18n, useT } from "@/components/i18n";
import { formatDate } from "@/lib/format";
import type { GameId } from "@/lib/games";
import type { ReleasePhase } from "@/lib/releases";

export type TickerItem = {
  id: string;
  game: GameId;
  gameName: string;
  name: string;
  date: string;
  href: string;
  phase: ReleasePhase;
  image?: string;
  alt?: string;
};

export function ReleaseTicker({ items }: { items: TickerItem[] }) {
  const t = useT();
  const { locale } = useI18n();
  return (
    <section className="wrap timeline-section" aria-label={t("calendarLabel")}>
      <p className="eyebrow">{t("timelineKicker")}</p>
      <h2 className="section-title">{t("timelineTitle")}</h2>
      <p className="lede">{t("timelineLede")}</p>
      <ol className="timeline">
        {items.map((item) => (
          <li key={item.id} className={`timeline-item ${item.phase}`}>
            <Link href={item.href}>
              {item.image ? (
                <span className="timeline-thumb">
                  <Image src={item.image} alt={item.alt || item.name} fill sizes="64px" className="fade-photo" />
                </span>
              ) : null}
              <span className="timeline-copy">
                <time dateTime={item.date}>{formatDate(item.date, locale)}</time>
                <span className="timeline-game">{item.gameName}</span>
                <strong>{item.name}</strong>
                <span className={`badge badge-${item.phase === "upcoming" ? "preorder" : "in_stock"}`}>
                  {item.phase === "upcoming" ? t("preorder") : t("outNow")}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
