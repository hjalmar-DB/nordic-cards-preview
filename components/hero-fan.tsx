"use client";

import Image from "next/image";
import Link from "next/link";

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
    <div className="shelf" aria-label="Featured products">
      {cards.slice(0, 3).map((card, index) => (
        <Link key={card.slug} href={`/product/${card.slug}`} className="shelf-card">
          <span className="shelf-photo">
            {card.image ? (
              <Image
                src={card.image}
                alt={card.alt}
                fill
                sizes="(max-width: 800px) 30vw, 220px"
                priority={index === 0}
                className="fade-photo"
              />
            ) : null}
          </span>
          <span className="shelf-meta">
            <span>{card.gameName}</span>
            <strong>{card.title}</strong>
          </span>
        </Link>
      ))}
    </div>
  );
}
