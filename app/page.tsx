import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Newsletter } from "@/components/catalog-ui";
import { T } from "@/components/i18n";
import { ProductGrid } from "@/components/product-card";
import { LiveCalendar } from "@/components/live-calendar";
import { heroProduct, newDrops, preorders, slabCase, worlds } from "@/lib/catalog";
import { formatKr } from "@/lib/format";
import { WEEKLY_EVENTS } from "@/lib/events";

export default function HomePage() {
  const hero = heroProduct();
  const heroImage = hero.images[0];
  const worldList = worlds();

  return (
    <>
      <section className="wrap grid items-center gap-8 py-8 md:grid-cols-[1.2fr_0.8fr] md:py-14">
        <div>
          <p className="eyebrow">
            <T k="heroKicker" />
          </p>
          <h1 className="m-0 text-5xl md:text-7xl">
            <T k="heroTitle" /> <em className="text-gold-2"><T k="heroEm" /></em>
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
        <Link href={`/product/${hero.slug}`} className="product-card hero-card mx-auto w-full max-w-sm">
          <div className="stage relative">
            {heroImage ? (
              <Image
                src={heroImage.url}
                alt={heroImage.alt}
                fill
                priority
                sizes="(max-width: 800px) 80vw, 380px"
              />
            ) : null}
            <span className="foil-sheen" aria-hidden="true" />
          </div>
          <div className="card-body">
            <p className="m-0 text-xs text-gold-2">{hero.gameName}</p>
            <h2 className="card-title line-clamp-2" title={hero.title}>
              {hero.title}
            </h2>
            <p className="price m-0">{formatKr(hero.priceISK)}</p>
          </div>
        </Link>
      </section>

      <section className="wrap grid grid-cols-2 gap-3 pb-8 md:grid-cols-3" aria-label="Trust">
        {[
          ["trustSales", "trustRating"],
          ["trustPro", "trustInsured"],
          ["trustVat", "trustDelivery"],
        ].flat().map((key) => (
          <p key={key} className="m-0 rounded-2xl border border-line bg-panel px-3 py-3 text-sm">
            <T k={key as "trustSales"} />
          </p>
        ))}
      </section>

      <Suspense fallback={<div className="ticker" aria-hidden="true"><div className="ticker-label">Release calendar</div></div>}>
        <LiveCalendar />
      </Suspense>

      <section className="wrap py-12">
        <p className="eyebrow">
          <T k="worldsKicker" />
        </p>
        <h2 className="m-0 text-4xl md:text-5xl">
          <T k="worldsTitle" />
        </h2>
        <div className="world-rail mt-5">
          {worldList.map((game) => (
            <Link
              key={game.id}
              href={`/category/${game.id}`}
              className={`world-card ${game.comingSoon ? "soon" : ""}`}
              style={{ ["--accent" as string]: game.accent, ["--wash" as string]: game.accentSoft }}
            >
              <span className="mt-auto grid gap-1">
                {game.comingSoon ? (
                  <span className="badge badge-preorder w-fit">
                    <T k="comingSoon" />
                  </span>
                ) : null}
                <strong>{game.name}</strong>
                <span className="text-sm text-ink">{game.tagline}</span>
                <span className="text-sm text-muted">
                  {game.comingSoon ? <T k="worldsSoon" /> : <T k="productCount" v={{ n: game.count }} />}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap py-4">
        <p className="eyebrow">
          <T k="newKicker" />
        </p>
        <h2 className="m-0 text-4xl">
          <T k="newTitle" />
        </h2>
        <p className="lede">
          <T k="newLede" />
        </p>
        <div className="mt-5">
          <ProductGrid products={newDrops(8)} priorityCount={0} />
        </div>
      </section>

      <section className="wrap py-10">
        <p className="eyebrow">
          <T k="preKicker" />
        </p>
        <h2 className="m-0 text-4xl">
          <T k="preTitle" />
        </h2>
        <p className="lede">
          <T k="preLede" />
        </p>
        <div className="mt-5">
          <ProductGrid products={preorders()} />
        </div>
      </section>

      <section className="wrap py-4">
        <p className="eyebrow">
          <T k="slabKicker" />
        </p>
        <h2 className="m-0 text-4xl">
          <T k="slabTitle" />
        </h2>
        <p className="lede">
          <T k="slabLede" />
        </p>
        <div className="mt-5">
          <ProductGrid products={slabCase(4)} />
        </div>
      </section>

      <section className="wrap py-12">
        <div className="grid gap-6 rounded-3xl border border-line bg-panel p-6 md:grid-cols-[1fr_1fr] md:p-8">
          <div>
            <p className="eyebrow">
              <T k="weekendKicker" />
            </p>
            <h2 className="m-0 text-4xl">
              <T k="weekendTitle" />
            </h2>
            <p className="lede">
              <T k="weekendLede" />
            </p>
            <Link className="btn btn-gold mt-4" href="/events">
              <T k="seeSchedule" />
            </Link>
          </div>
          <ul className="m-0 grid list-none gap-3 p-0">
            {WEEKLY_EVENTS.map((event) => (
              <li key={event.id} className="rounded-2xl border border-line px-4 py-3">
                <p className="m-0 text-xs uppercase tracking-widest text-gold-2">{event.game}</p>
                <p className="serif m-0 text-2xl">{event.titleEn}</p>
                <p className="m-0 text-sm text-muted">
                  {event.weekdayEn} · {event.start}–{event.end}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap py-4">
        <h2 className="text-4xl">
          <T k="whyTitle" />
        </h2>
        <div className="grid gap-3 md:grid-cols-4">
          {(
            [
              ["whyAuth", "whyAuthBody"],
              ["whyShip", "whyShipBody"],
              ["whyHands", "whyHandsBody"],
              ["whyDay", "whyDayBody"],
            ] as const
          ).map(([title, body]) => (
            <article key={title} className="rounded-2xl border border-line p-4">
              <h3 className="m-0 text-2xl">
                <T k={title} />
              </h3>
              <p className="text-muted">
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
