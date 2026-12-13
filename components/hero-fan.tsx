"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

export type FanCard = {
  slug: string;
  title: string;
  gameName: string;
  priceISK: number;
  image: string;
  alt: string;
  accent: string;
};

const DEPTH = [0.45, 1, 0.7];
const SHIFT = ["16px", "-12px", "22px"];

export function HeroFan({ cards }: { cards: FanCard[] }) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 220);
        root.style.setProperty("--float", `${Math.round(y * -0.06)}px`);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      ref={stage}
      className="hero-stage"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        event.currentTarget.style.setProperty("--px", `${Math.round(px * 18)}px`);
        event.currentTarget.style.setProperty("--py", `${Math.round(py * 12)}px`);
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty("--px", "0px");
        event.currentTarget.style.setProperty("--py", "0px");
      }}
    >
      {cards.slice(0, 3).map((card, index) => (
        <span
          key={`${card.slug}-pool`}
          className={`pool pool-${index}`}
          style={{ background: card.accent }}
          aria-hidden="true"
        />
      ))}
      {cards.slice(0, 3).map((card, index) => (
        <Link
          key={card.slug}
          href={`/product/${card.slug}`}
          className="hero-piece"
          style={{ ["--d" as string]: DEPTH[index], ["--shift" as string]: SHIFT[index] }}
        >
          <span className="hero-photo">
            {card.image ? (
              <Image
                src={card.image}
                alt={card.alt}
                fill
                sizes="(max-width: 800px) 34vw, 240px"
                priority={false}
                className="fade-photo"
              />
            ) : null}
            <span className="foil-sheen" aria-hidden="true" />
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
