import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AddButton, Newsletter } from "@/components/catalog-ui";
import { Countdown } from "@/components/countdown";
import { HeroFan } from "@/components/hero-fan";
import { T } from "@/components/i18n";
import { LiveCalendar } from "@/components/live-calendar";
import { PhotoMarquee } from "@/components/marquee";
import { ProductCard, ProductGrid } from "@/components/product-card";
import { toCardView, toCartItem } from "@/lib/card-view";
import { Rail } from "@/components/rail";
import { Reveal } from "@/components/reveal";
import { featuredDrop, freshSingles, getProduct, heroFan, preorders, sealedShelf, worlds } from "@/lib/catalog";
import { gameById } from "@/lib/games";
import { formatDate, formatKr } from "@/lib/format";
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
  const arrivals = freshSingles(8);
  const sealed = sealedShelf(8);
  const upcoming = preorders();
  const worldList = worlds().filter((game) => !game.comingSoon);
  const drop = featuredDrop();
  const dropImage = drop.images[0];
  const dropGame = gameById(drop.game);
  const dropUpcoming = drop.stock === "preorder" && Boolean(drop.releaseAt);
  const marquee = [...freshSingles(4), ...sealedShelf(4)]
    .filter((product) => product.images[0])
    .map((product) => ({ src: product.images[0].url, alt: product.images[0].alt }));
  const roomShots = [
    "151-mini-tin-display-case",
    "romance-dawn-booster-box-white-bottom",
    "umbreon-ex-161-131",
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

      <PhotoMarquee items={marquee} />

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

      <Reveal className="band band-grid">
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
      </Reveal>

      <section className="spotlight" style={{ ["--accent" as string]: dropGame?.accent ?? "#ffcb05" }}>
        <div className="wrap spotlight-grid">
          <div className="spotlight-copy">
            <p className="eyebrow">
              <T k={dropUpcoming ? "spotlightKicker" : "freshKicker"} />
            </p>
            <h2 className="section-title">{drop.title}</h2>
            <p className="lede">
              {drop.gameName}
              {drop.releaseAt ? ` · ${formatDate(drop.releaseAt.slice(0, 10))}` : ""}
            </p>
            <p className="price spotlight-price">{formatKr(drop.priceISK)}</p>
            {dropUpcoming ? <Countdown iso={drop.releaseAt} /> : null}
            <div className="mt-5 flex flex-wrap gap-3">
              <AddButton item={toCartItem(toCardView(drop))} />
              <Link className="btn btn-ghost" href={`/product/${drop.slug}`}>
                <T k={dropUpcoming ? "preorderCta" : "shopNow"} />
              </Link>
            </div>
          </div>
          <Link href={`/product/${drop.slug}`} className="spotlight-photo">
            {dropImage ? (
              <Image src={dropImage.url} alt={dropImage.alt} fill sizes="(max-width: 800px) 90vw, 520px" className="fade-photo" />
            ) : null}
            <span className="foil-sheen" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <T k="freshKicker" />
            </p>
            <h2 className="section-title">
              <T k="freshTitle" />
            </h2>
            <p className="lede">
              <T k="freshLede" />
            </p>
          </div>
        </div>
        <Rail>
          {arrivals.map((product) => (
            <ProductCard key={product.id} card={toCardView(product)} />
          ))}
        </Rail>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <T k="sealedKicker" />
            </p>
            <h2 className="section-title">
              <T k="sealedTitle" />
            </h2>
            <p className="lede">
              <T k="sealedLede" />
            </p>
          </div>
        </div>
        <Rail>
          {sealed.map((product) => (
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
