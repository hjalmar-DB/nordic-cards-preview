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

/** Five frames, matching the logo: outer cards lean in, the centre card stands straight. */
const POSE = ["fan-a", "fan-b", "fan-c", "fan-d", "fan-e"];

export function HeroFan({ cards }: { cards: FanCard[] }) {
  return (
    <div className="card-fan" aria-label="Featured products">
      {cards.slice(0, 5).map((card, index) => (
        <Link key={card.slug} href={`/product/${card.slug}`} className={`fan-card ${POSE[index] ?? "fan-c"}`}>
          <span className="fan-frame" style={{ background: card.accent }}>
            {card.image ? (
              <Image
                src={card.image}
                alt={card.alt}
                fill
                sizes="(max-width: 800px) 28vw, 180px"
                priority={index === 2}
                className="fan-img"
              />
            ) : null}
          </span>
        </Link>
      ))}
    </div>
  );
}
