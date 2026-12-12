"use client";

import Link from "next/link";
import { useT } from "@/components/i18n";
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
};

export function ReleaseTicker({ items }: { items: TickerItem[] }) {
  const t = useT();
  const loop = [...items, ...items];
  return (
    <section className="ticker" aria-label={t("calendarLabel")}>
      <div className="ticker-label">{t("calendarLabel")}</div>
      <div className="overflow-hidden">
        <div className="ticker-track">
          {loop.map((item, index) => {
            const hidden = index >= items.length;
            return (
              <Link
                key={`${item.id}-${index}`}
                href={item.href}
                className="ticker-item"
                aria-hidden={hidden || undefined}
                tabIndex={hidden ? -1 : undefined}
              >
                <span style={{ color: "var(--color-gold-2)" }}>{item.gameName}</span>
                <strong>{item.name}</strong>
                <span>· {formatDate(item.date)}</span>
                <span className={`phase ${item.phase}`}>
                  {item.phase === "upcoming" ? t("nextRelease") : t("outNow")}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
