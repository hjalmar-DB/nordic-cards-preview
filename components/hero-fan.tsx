"use client";

import Image from "next/image";
import Link from "next/link";
import { formatKr } from "@/lib/format";

export type FanCard = {
  slug: string;
  title: string;
  gameName: string;
  priceISK: number;
  image: string;
  alt: string;
  accent: string;
};

export function HeroFan({ cards }: { cards: FanCard[] }) {
  return (
    <div className="fan" aria-label="Featured products">
      {cards.map((card, index) => (
        <Link
          key={card.slug}
          href={`/product/${card.slug}`}
          className="fan-card"
          style={{ ["--i" as string]: index, ["--n" as string]: cards.length, ["--accent" as string]: card.accent }}
        >
          <span className="fan-photo">
            {card.image ? (
              <Image
                src={card.image}
                alt={card.alt}
                fill
                sizes="180px"
                priority={index === 2}
              />
            ) : null}
            <span className="foil-sheen" aria-hidden="true" />
          </span>
          <span className="fan-meta">
            <span>{card.gameName}</span>
            <strong>{card.title}</strong>
            <span className="price">{formatKr(card.priceISK)}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
