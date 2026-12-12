"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CartInput } from "@/components/cart";
import { useCart } from "@/components/cart";
import { useT } from "@/components/i18n";
import type { StockStatus } from "@/lib/stock";

export function StockBadge({ status, count }: { status: StockStatus; count: number }) {
  const t = useT();
  const key = status === "low_stock" && count === 1 ? "onlyOne" : status;
  return (
    <span className={`badge badge-${status}`}>
      <i aria-hidden="true" />
      {t(key)}
    </span>
  );
}

export function AddButton({
  item,
  compact = false,
}: {
  item: CartInput;
  compact?: boolean;
}) {
  const t = useT();
  const { add } = useCart();
  const disabled = item.stock === "out_of_stock" || item.max < 1;
  const label = disabled ? t("soldOut") : item.stock === "preorder" ? t("preorderCta") : t("add");
  return (
    <button
      type="button"
      className={compact ? "icon-btn" : "btn btn-gold"}
      disabled={disabled}
      aria-label={`${label}. ${item.title}`}
      onClick={() => add(item, 1)}
    >
      {compact ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      ) : (
        label
      )}
    </button>
  );
}

export function StickyBuy({ item, price }: { item: CartInput; price: string }) {
  const t = useT();
  const { add } = useCart();
  const disabled = item.stock === "out_of_stock" || item.max < 1;
  return (
    <div className="sticky-atc md:hidden">
      <div>
        <div className="price">{price}</div>
        <StockBadge status={item.stock} count={item.max} />
      </div>
      <button type="button" className="btn btn-gold" disabled={disabled} onClick={() => add(item, 1)}>
        {disabled ? t("soldOut") : item.stock === "preorder" ? t("preorderCta") : t("add")}
      </button>
    </div>
  );
}

export function QtyAdd({ item }: { item: CartInput }) {
  const t = useT();
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const disabled = item.stock === "out_of_stock" || item.max < 1;
  const max = Math.max(1, item.max);
  return (
    <div className="flex flex-wrap gap-2 items-end">
      <label className="field" style={{ width: "6rem" }}>
        <span>{t("qty")}</span>
        <input
          type="number"
          min={1}
          max={max}
          value={qty}
          disabled={disabled}
          aria-label={t("qtyFor", { name: item.title })}
          onChange={(event) => setQty(Math.min(max, Math.max(1, Number(event.target.value) || 1)))}
        />
      </label>
      <button
        type="button"
        className="btn btn-gold"
        disabled={disabled}
        onClick={() => add(item, qty)}
      >
        {disabled ? t("soldOut") : item.stock === "preorder" ? t("preorderCta") : t("add")}
      </button>
    </div>
  );
}

export function Gallery({ images, title }: { images: { url: string; alt: string }[]; title: string }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const image = images[index] ?? images[0];
  if (!image) return null;
  return (
    <div>
      <div className="stage rounded-2xl overflow-hidden">
        <Image src={image.url} alt={image.alt} fill sizes="(max-width: 800px) 92vw, 480px" priority />
        <span className="foil-sheen" aria-hidden="true" />
      </div>
      <div className="flex flex-wrap gap-2 mt-3 items-center">
        {images.map((shot, shotIndex) => (
          <button
            key={shot.url}
            type="button"
            className="stage"
            style={{ width: "4.5rem", aspectRatio: "1", borderRadius: "0.7rem", outline: shotIndex === index ? "2px solid #e7c48a" : undefined }}
            aria-label={t("changePhoto", { n: shotIndex + 1 })}
            onClick={() => setIndex(shotIndex)}
          >
            <Image src={shot.url} alt={shot.alt} fill sizes="72px" />
          </button>
        ))}
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(true)}>
          {t("enlarge")}
        </button>
      </div>
      {open ? (
        <div className="menu-panel" role="dialog" aria-modal="true" aria-label={title}>
          <button type="button" className="btn btn-ghost self-end" onClick={() => setOpen(false)}>
            {t("close")}
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.url} alt={image.alt} className="max-h-[80vh] object-contain mx-auto" />
        </div>
      ) : null}
    </div>
  );
}

type FilterOption = { value: string; label: string };

export function FilterBar({
  action,
  games,
  categories,
  lockGame,
  values,
}: {
  action: string;
  games: FilterOption[];
  categories: FilterOption[];
  lockGame?: boolean;
  values: { game?: string; category?: string; kind?: string; stock?: string; sort?: string; q?: string };
}) {
  const t = useT();
  const router = useRouter();

  function push(form: HTMLFormElement) {
    const data = new FormData(form);
    const params = new URLSearchParams();
    for (const [key, value] of data.entries()) {
      if (typeof value === "string" && value && value !== "all") params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `${action}?${qs}` : action, { scroll: false });
  }

  return (
    <form
      className="grid gap-3 md:grid-cols-6 mb-4"
      action={action}
      method="get"
      onChange={(event) => {
        if (event.target instanceof HTMLInputElement) return;
        push(event.currentTarget);
      }}
    >
      <label className="field md:col-span-2">
        <span>{t("search")}</span>
        <input name="q" defaultValue={values.q ?? ""} placeholder={t("searchPlaceholder")} />
      </label>
      {lockGame ? (
        <input type="hidden" name="game" value={values.game ?? ""} />
      ) : (
        <label className="field">
          <span>{t("games")}</span>
          <select name="game" defaultValue={values.game ?? "all"} aria-label={t("games")}>
            <option value="all">{t("allGames")}</option>
            {games.map((game) => (
              <option key={game.value} value={game.value}>{game.label}</option>
            ))}
          </select>
        </label>
      )}
      <label className="field">
        <span>{t("filters")}</span>
        <select name="category" defaultValue={values.category ?? "all"} aria-label={t("allCategories")}>
          <option value="all">{t("allCategories")}</option>
          {categories.map((category) => (
            <option key={category.value} value={category.value}>{category.label}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>{t("kindAll")}</span>
        <select name="kind" defaultValue={values.kind ?? "all"} aria-label={t("kindAll")}>
          <option value="all">{t("kindAll")}</option>
          <option value="sealed">{t("kindSealed")}</option>
          <option value="graded">{t("kindGraded")}</option>
        </select>
      </label>
      <label className="field">
        <span>{t("allStock")}</span>
        <select name="stock" defaultValue={values.stock ?? "all"} aria-label={t("allStock")}>
          <option value="all">{t("allStock")}</option>
          <option value="in_stock">{t("in_stock")}</option>
          <option value="low_stock">{t("low_stock")}</option>
          <option value="preorder">{t("preorder")}</option>
        </select>
      </label>
      <label className="field">
        <span>{t("sortFeatured")}</span>
        <select name="sort" defaultValue={values.sort ?? "featured"} aria-label={t("sortFeatured")}>
          <option value="featured">{t("sortFeatured")}</option>
          <option value="price-asc">{t("sortPriceAsc")}</option>
          <option value="price-desc">{t("sortPriceDesc")}</option>
          <option value="name">{t("sortName")}</option>
        </select>
      </label>
      <button className="btn btn-ghost" type="submit">{t("apply")}</button>
    </form>
  );
}

export function NotifyForm({ game, gameName }: { game: string; gameName: string }) {
  const t = useT();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState("");

  return (
    <form
      className="grid gap-2 max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
        const key = "nc-notify";
        const current = JSON.parse(window.localStorage.getItem(key) || "[]") as { game: string; email: string }[];
        current.push({ game, email });
        window.localStorage.setItem(key, JSON.stringify(current));
        setDone(t("notifySaved", { game: gameName, email }));
        setEmail("");
      }}
    >
      <label className="field">
        <span>{t("notifyEmail")}</span>
        <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
      </label>
      <button type="button" className="btn btn-gold" onClick={(event) => event.currentTarget.form?.requestSubmit()}>
        {t("notifyMe")}
      </button>
      {done ? <p role="status">{done}</p> : null}
    </form>
  );
}

export function Newsletter() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <section className="wrap py-12">
      <div className="rounded-3xl border border-line p-6 md:p-8 bg-panel">
        <p className="eyebrow">{t("newsTitle")}</p>
        <h2 className="text-4xl m-0">{t("newsTitle")}</h2>
        <p className="lede">{t("newsBody")}</p>
        {done ? (
          <p role="status">{t("newsSaved")}</p>
        ) : (
          <form
            className="grid gap-3 max-w-lg"
            onSubmit={(event) => {
              event.preventDefault();
              if (!consent) return;
              const list = JSON.parse(window.localStorage.getItem("nc-news") || "[]") as string[];
              list.push(email);
              window.localStorage.setItem("nc-news", JSON.stringify(list));
              setDone(true);
            }}
          >
            <label className="field">
              <span>{t("email")}</span>
              <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
            </label>
            <label className="flex gap-2 items-start text-sm text-muted">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required />
              <span>
                {t("newsConsent")} <Link href="/legal/privacy">{t("privacy")}</Link>
              </span>
            </label>
            <button className="btn btn-gold" type="submit">{t("newsSubscribe")}</button>
          </form>
        )}
      </div>
    </section>
  );
}

export function CheckoutSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
  const t = useT();
  const steps = [
    { n: 1, href: "/checkout", label: t("stepCart") },
    { n: 2, href: "/checkout/details", label: t("stepDetails") },
    { n: 3, href: "/checkout/payment", label: t("stepPayment") },
    { n: 4, href: "/checkout/confirmed", label: t("stepConfirmed") },
  ] as const;
  return (
    <ol className="steps">
      {steps.map((step) => (
        <li key={step.n}>
          {step.n < current ? (
            <Link href={step.href} className="on">
              <i />
              {step.n}. {step.label}
            </Link>
          ) : (
            <span className={step.n === current ? "on" : undefined}>
              <i />
              {step.n}. {step.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
