import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Newsletter } from "@/components/catalog-ui";
import { HeroFan } from "@/components/hero-fan";
import { T } from "@/components/i18n";
import { LiveCalendar } from "@/components/live-calendar";
import { ProductCard, ProductGrid } from "@/components/product-card";
import { toCardView } from "@/lib/card-view";
import { Rail } from "@/components/rail";
import { getProduct, heroFan, newDrops, preorders, slabCase, worlds } from "@/lib/catalog";
import { gameById } from "@/lib/games";
import { WEEKLY_EVENTS } from "@/lib/events";
import { SHOP } from "@/lib/dropp";

export default function HomePage() {
  const fan = heroFan().map((product) => ({
    slug: product.slug,
    title: product.title,
    gameName: product.gameName,
    priceISK: product.priceISK,
    image: product.images[0]?.url ?? "",
    alt: product.images[0]?.alt ?? product.title,
    accent: gameById(product.game)?.accent ?? "#efe6ff",
  }));
  const arrivals = newDrops(8);
  const upcoming = preorders();
  const slabs = slabCase(4);
  const worldList = worlds();
  const roomShots = [
    "journey-together-elite-trainer-box-sv09",
    "the-dominance-of-god-booster-box",
    "compendium-of-rathe-booster-box",
  ]
    .map((slug) => getProduct(slug))
    .filter((product) => product != null);

  return (
    <>
      <section className="wrap hero-grid">
        <div>
          <h1 className="display">
            <T k="heroTitle" />
          </h1>
          <p className="lede mt-4">
            <T k="heroLede" />
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="btn btn-gold" href="/shop">
              <T k="browse" />
            </Link>
            <Link className="btn btn-ghost" href="/events">
              <T k="seeEvents" />
            </Link>
          </div>
        </div>
        <HeroFan cards={fan} />
      </section>

      <ul className="trust-strip wrap" aria-label="Trust">
        <li>
          <T k="utilityShop" />
        </li>
        <li>
          <T k="utilityDropp" />
        </li>
        <li>
          <T k="trustPay" />
        </li>
        <li>
          <T k="hours" />
        </li>
        <li>
          <T k="trustVat" />
        </li>
        <li>
          <T k="trustInsured" />
        </li>
      </ul>

      <section className="wrap section">
        <p className="eyebrow">
          <T k="worldsKicker" />
        </p>
        <h2 className="section-title">
          <T k="worldsTitle" />
        </h2>
        <div className="game-bento">
          {worldList.map((game) => (
            <Link
              key={game.id}
              href={`/category/${game.id}`}
              className={`game-tile${game.comingSoon ? " soon" : ""}`}
              style={{ ["--accent" as string]: game.accent }}
            >
              {game.cover ? (
                <Image
                  src={game.cover.url}
                  alt={game.cover.alt}
                  fill
                  sizes="(max-width: 800px) 50vw, 25vw"
                  className="tile-photo fade-photo"
                  style={{ objectFit: "cover", objectPosition: game.id === "digimon" ? "12% center" : "center" }}
                />
              ) : null}
              <span className="game-shade" aria-hidden="true" />
              <span className="game-copy">
                {game.comingSoon ? (
                  <span className="badge badge-preorder w-fit">
                    <T k="comingSoon" />
                  </span>
                ) : null}
                <strong>{game.name}</strong>
                <span>{game.tagline}</span>
                <span className="text-sm">
                  {game.comingSoon ? <T k="worldsSoon" /> : <T k="productCount" v={{ n: game.count }} />}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <T k="newKicker" />
            </p>
            <h2 className="section-title">
              <T k="newTitle" />
            </h2>
            <p className="lede">
              <T k="newLede" />
            </p>
          </div>
        </div>
        <Rail>
          {arrivals.map((product) => (
            <ProductCard key={product.id} card={toCardView(product)} />
          ))}
        </Rail>
      </section>

      <Suspense fallback={<div className="wrap section"><p className="eyebrow">Release calendar</p></div>}>
        <LiveCalendar />
      </Suspense>

      {upcoming.length > 0 ? (
        <section className="wrap section">
          <p className="eyebrow">
            <T k="preKicker" />
          </p>
          <h2 className="section-title">
            <T k="preTitle" />
          </h2>
          <p className="lede">
            <T k="preLede" />
          </p>
          <div className="mt-5">
            <ProductGrid products={upcoming} />
          </div>
        </section>
      ) : null}

      <section className="wrap section">
        <p className="eyebrow">
          <T k="slabKicker" />
        </p>
        <h2 className="section-title">
          <T k="slabTitle" />
        </h2>
        <p className="lede">
          <T k="slabLede" />
        </p>
        <div className="mt-5">
          <ProductGrid products={slabs} />
        </div>
      </section>

      <section className="wrap section">
        <div className="room">
          <div>
            <p className="eyebrow">
              <T k="playKicker" />
            </p>
            <h2 className="section-title">
              <T k="playTitle" />
            </h2>
            <p className="lede">
              <T k="playBody" />
            </p>
            <p className="sample-note">
              <T k="sampleSchedule" />
            </p>
            <p className="text-sm text-muted">
              {SHOP.street}, {SHOP.postal} {SHOP.city}
              <br />
              <T k="hours" />
            </p>
            <Link className="btn btn-gold mt-4" href="/events">
              <T k="seeSchedule" />
            </Link>
            <ul className="event-list">
              {WEEKLY_EVENTS.map((event) => (
                <li key={event.id}>
                  <p className="m-0 text-xs uppercase tracking-widest text-gold-2">{event.game}</p>
                  <p className="serif m-0 text-2xl">{event.titleEn}</p>
                  <p className="m-0 text-sm text-muted">
                    {event.weekdayEn} · {event.start}–{event.end}
                    {" · "}
                    {event.entry === "free" ? <T k="freeEntry" /> : <T k="paidEntry" />}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="room-photos">
            {roomShots.map((product) => (
              <Link key={product.id} href={`/product/${product.slug}`} className="room-photo">
                {product.images[0] ? (
                  <Image
                    src={product.images[0].url}
                    alt={product.images[0].alt}
                    fill
                    sizes="(max-width: 800px) 40vw, 220px"
                    className="fade-photo"
                  />
                ) : null}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <h2 className="section-title">
          <T k="whyTitle" />
        </h2>
        <div className="why-grid">
          {(
            [
              ["whyAuth", "whyAuthBody"],
              ["whyShip", "whyShipBody"],
              ["whyHands", "whyHandsBody"],
              ["whyDay", "whyDayBody"],
            ] as const
          ).map(([title, body]) => (
            <article key={title}>
              <h3>
                <T k={title} />
              </h3>
              <p>
                <T k={body} />
              </p>
            </article>
          ))}
        </div>
      </section>

      <Newsletter />
    </>
  );
}
