"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { CartProvider, useCart } from "@/components/cart";
import { I18nProvider, useI18n, useT } from "@/components/i18n";
import { formatKr } from "@/lib/format";
import { SHOP } from "@/lib/dropp";

function IconSearch() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16.5 20 20.5" />
    </svg>
  );
}

function IconBag() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 8h12l-1 12H7L6 8Z" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" />
    </svg>
  );
}

function IconMenu() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h12" />
    </svg>
  );
}

const LINKS = [
  { href: "/shop", key: "shop" },
  { href: "/events", key: "events" },
  { href: "/sell-your-cards", key: "sell" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

function subscribeConsent(onChange: () => void) {
  window.addEventListener("nc-consent", onChange);
  return () => window.removeEventListener("nc-consent", onChange);
}

function readConsent() {
  return window.localStorage.getItem("nc-consent");
}

export function CookieBar() {
  const t = useT();
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => null);
  const visible = consent !== "all" && consent !== "essential";

  useEffect(() => {
    document.documentElement.classList.toggle("has-cookie", visible);
    return () => document.documentElement.classList.remove("has-cookie");
  }, [visible]);

  if (!visible) return null;

  function choose(value: "all" | "essential") {
    window.localStorage.setItem("nc-consent", value);
    window.dispatchEvent(new Event("nc-consent"));
  }

  return (
    <div
      className="cookie-slot"
      style={{
        position: "fixed",
        right: "12px",
        bottom: "12px",
        zIndex: 45,
        width: "320px",
        maxWidth: "calc(100% - 24px)",
        height: "52px",
        overflow: "hidden",
      }}
    >
    <div className="cookie-bar" role="region" aria-label="Cookies" style={{ height: "52px", width: "320px", maxWidth: "100%" }}>
      <p>
        {t("cookieText")}{" "}
        <Link href="/legal/privacy">{t("privacy")}</Link>
      </p>
      <div className="cookie-actions">
        <button type="button" className="btn btn-ghost" onClick={() => choose("essential")}>
          {t("essentials")}
        </button>
        <button type="button" className="btn btn-ice" onClick={() => choose("all")}>
          {t("accept")}
        </button>
      </div>
    </div>
    </div>
  );
}

export function Header() {
  const t = useT();
  const { locale, setLocale } = useI18n();
  const { count, setOpen } = useCart();
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menu = menuPath === pathname;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menu) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <header className="site-header">
      <div className="element-stripe" aria-hidden="true">
        <span /><span /><span /><span /><span />
      </div>
      <div className="wrap nav-bar">
        <Link href="/" className="wordmark" aria-label="TCG101">
          <img src="/brand/logo/horizontal/tcg101-horizontal-on-light.svg" alt="" width={168} height={36} />
        </Link>
        <nav className="desktop-nav" aria-label="Primary">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}>
              {t(link.key)}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <SearchButton />
          <button
            type="button"
            className="icon-btn"
            aria-label={locale === "en" ? `IS, ${t("langIs")}` : `EN, ${t("langEn")}`}
            onClick={() => setLocale(locale === "en" ? "is" : "en")}
          >
            {locale === "en" ? "IS" : "EN"}
          </button>
          <Link href="/account" className="icon-btn account-link" aria-label={t("account")}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="8" r="3.2" />
              <path d="M5 19.2c1.4-3 3.8-4.4 7-4.4s5.6 1.4 7 4.4" />
            </svg>
          </Link>
          <button type="button" className="icon-btn" aria-label={t("openCart")} onClick={() => setOpen(true)}>
            <IconBag />
            {count > 0 ? <span className="cart-count">{count}</span> : null}
          </button>
          <button type="button" className="icon-btn menu-toggle" aria-label={t("openMenu")} onClick={() => setMenuPath(pathname)}>
            <IconMenu />
          </button>
        </div>
      </div>
      {menu ? (
        <div className="menu-panel" role="dialog" aria-modal="true" aria-label={t("menu")}>
          <div className="flex justify-end">
            <button ref={closeRef} type="button" className="btn btn-ghost" onClick={() => setMenuPath(null)}>
              {t("closeMenu")}
            </button>
          </div>
          <nav className="grid gap-2 mt-6" aria-label="Mobile">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href}>
                {t(link.key)}
              </Link>
            ))}
            <Link href="/account">{t("account")}</Link>
            <Link href="/track-order">{t("track")}</Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function SearchButton() {
  const t = useT();
  return (
    <button
      type="button"
      className="icon-btn"
      aria-label={t("search")}
      onClick={() => window.dispatchEvent(new CustomEvent("nc-search"))}
    >
      <IconSearch />
    </button>
  );
}

type Hit = {
  slug: string;
  title: string;
  gameName: string;
  priceISK: number;
  image: string;
  alt: string;
};

export function SearchDialog() {
  const t = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => {
    const openSearch = () => setOpen(true);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "/" && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("nc-search", openSearch);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("nc-search", openSearch);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (query.trim().length < 2) return;
    const handle = window.setTimeout(() => {
      void fetch(`/api/search?q=${encodeURIComponent(query)}`)
        .then((response) => response.json())
        .then((data: { results: Hit[] }) => {
          setHits(data.results ?? []);
          setActive(0);
        })
        .catch(() => setHits([]));
    }, 120);
    return () => window.clearTimeout(handle);
  }, [query]);

  if (!open) return null;

  function go(slug?: string) {
    setOpen(false);
    if (slug) router.push(`/product/${slug}`);
    else router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <>
      <button type="button" className="menu-backdrop" aria-label={t("close")} onClick={() => setOpen(false)} />
      <div className="search-panel" role="dialog" aria-modal="true" aria-label={t("dialogSearch")}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const hit = hits[active];
            go(hit?.slug);
          }}
        >
          <label className="field">
            <span className="sr-only">{t("search")}</span>
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("searchPlaceholder")}
              role="combobox"
              aria-expanded={hits.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setActive((index) => Math.min(hits.length - 1, index + 1));
                }
                if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setActive((index) => Math.max(0, index - 1));
                }
              }}
            />
          </label>
        </form>
        {query.trim().length < 2 ? (
          <p className="text-muted text-sm px-2">{t("searchEmpty")}</p>
        ) : hits.length === 0 ? (
          <p className="text-muted text-sm px-2">{t("searchNone")}</p>
        ) : (
          <ul id={listId} role="listbox" className="grid mt-2">
            {hits.map((hit, index) => (
              <li key={hit.slug}>
                <Link
                  href={`/product/${hit.slug}`}
                  className="search-hit"
                  role="option"
                  aria-selected={index === active}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => setOpen(false)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={hit.image} alt={hit.alt} width={48} height={64} className="h-14 w-12 object-contain" />
                  <span>
                    <span className="block text-xs text-gold-2">{hit.gameName}</span>
                    <span className="block line-clamp-2">{hit.title}</span>
                  </span>
                  <span className="price text-sm">{formatKr(hit.priceISK)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {query.trim().length >= 2 ? (
          <button type="button" className="btn btn-ghost mt-2" onClick={() => go()}>
            {t("viewAll")}
          </button>
        ) : null}
      </div>
    </>
  );
}

export function CartDrawer() {
  const t = useT();
  const { lines, open, setOpen, setQty, remove, subtotal } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <>
      <button type="button" className="drawer-backdrop" aria-label={t("closeCart")} onClick={() => setOpen(false)} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={t("cartDrawer")}>
        <div className="flex items-center justify-between px-4 py-4 border-b border-line">
          <h2 className="serif text-2xl m-0">{t("cartTitle")}</h2>
          <button ref={closeRef} type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
            {t("close")}
          </button>
        </div>
        <div className="flex-1 overflow-auto px-4 py-3 grid gap-3 content-start">
          {lines.length === 0 ? (
            <p className="text-muted">{t("cartEmpty")}</p>
          ) : (
            lines.map((line) => (
              <div key={line.id} className="grid grid-cols-[4rem_1fr] gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={line.image} alt={line.alt} width={64} height={80} className="h-20 w-16 object-contain" />
                <div>
                  <Link href={`/product/${line.slug}`} className="line-clamp-2" onClick={() => setOpen(false)}>
                    {line.title}
                  </Link>
                  <p className="price m-0 text-sm">{formatKr(line.priceISK)}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <label className="sr-only" htmlFor={`qty-${line.id}`}>
                      {t("qtyFor", { name: line.title })}
                    </label>
                    <input
                      id={`qty-${line.id}`}
                      className="select"
                      style={{ width: "4.5rem", minHeight: "2.2rem" }}
                      type="number"
                      min={1}
                      max={line.max}
                      value={line.qty}
                      onChange={(event) => setQty(line.id, Number(event.target.value))}
                    />
                    <button type="button" className="btn btn-ghost" style={{ minHeight: "2.2rem" }} onClick={() => remove(line.id)}>
                      {t("remove")}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="px-4 py-4 border-t border-line grid gap-3">
          <p className="flex justify-between m-0">
            <span>{t("subtotal")}</span>
            <span className="price">{formatKr(subtotal)}</span>
          </p>
          <p className="text-sm text-muted m-0">{t("includesShip")}</p>
          <Link href="/checkout" className="btn btn-gold" onClick={() => setOpen(false)}>
            {t("checkout")}
          </Link>
        </div>
      </aside>
    </>
  );
}

export function Footer() {
  const t = useT();
  const worlds = [
    ["pokemon", "Pokémon"],
    ["one-piece", "One Piece"],
    ["yugioh", "Yu-Gi-Oh!"],
    ["riftbound", "Riftbound"],
    ["gundam", "Gundam"],
    ["dragon-ball", "Dragon Ball"],
    ["flesh-and-blood", "Flesh and Blood"],
    ["digimon", "Digimon"],
    ["magic-the-gathering", "Magic: The Gathering"],
  ] as const;

  return (
    <footer className="site-footer">
      <div className="wrap footer-brand">
        <img src="/brand/logo/horizontal/tcg101-horizontal-on-dark.svg" alt="TCG101" width={220} height={46} />
        <p className="lede">{t("heroLede")}</p>
      </div>
      <div className="wrap grid gap-8 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-ink">
            <img src="/brand/logo/icon/tcg101-icon-on-dark.svg" alt="" width={36} height={36} />
            <strong className="serif text-xl">TCG101</strong>
          </div>
          <p>
            <a href={SHOP.map}>{SHOP.street}, {SHOP.postal} {SHOP.city}</a>
            <br />
            {SHOP.coords}
          </p>
        </div>
        <div>
          <h2 className="text-ink text-lg">{t("shop")}</h2>
          <ul className="grid gap-1 list-none p-0 m-0">
            <li><Link href="/shop">{t("shop")}</Link></li>
            {worlds.map(([slug, name]) => (
              <li key={slug}><Link href={`/category/${slug}`}>{name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-ink text-lg">{t("visit")}</h2>
          <ul className="grid gap-1 list-none p-0 m-0">
            <li><Link href="/events">{t("events")}</Link></li>
            <li><Link href="/sell-your-cards">{t("sell")}</Link></li>
            <li><Link href="/about">{t("about")}</Link></li>
            <li><Link href="/contact">{t("contact")}</Link></li>
            <li><Link href="/track-order">{t("track")}</Link></li>
            <li><Link href="/account">{t("account")}</Link></li>
            <li><a href={SHOP.facebook}>{t("follow")}</a></li>
          </ul>
        </div>
        <div>
          <h2 className="text-ink text-lg">{t("legal")}</h2>
          <ul className="grid gap-1 list-none p-0 m-0">
            <li><Link href="/legal/privacy">{t("privacy")}</Link></li>
            <li><Link href="/legal/terms">{t("terms")}</Link></li>
            <li><Link href="/legal/refund-policy">{t("refunds")}</Link></li>
            <li><Link href="/legal/shipping-policy">{t("shippingPolicy")}</Link></li>
            <li><Link href="/legal/cookies">{t("cookies")}</Link></li>
          </ul>
          <p className="text-sm grid gap-1">
            <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a>
            <a href={SHOP.phoneHref}>{SHOP.phone}</a>
            <span>{t("hours")}</span>
          </p>
        </div>
      </div>
      <div className="wrap pt-6 text-sm">
        <p>{t("companyLine")}</p>
        <p>{t("vatLine")}</p>
      </div>
    </footer>
  );
}

function SkipLink() {
  const t = useT();
  return (
    <a className="skip" href="#main">
      {t("skip")}
    </a>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <CartProvider>
        <SkipLink />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <CookieBar />
        <CartDrawer />
        <SearchDialog />
      </CartProvider>
    </I18nProvider>
  );
}
