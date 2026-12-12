"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { placeOrder } from "@/app/checkout/actions";
import { useCart } from "@/components/cart";
import { CheckoutSteps } from "@/components/catalog-ui";
import { useI18n, useT } from "@/components/i18n";
import { useLocalJson, writeLocal } from "@/components/storage";
import { DROPP_ISK, DROPP_POINTS, SHOP, SHOP_PICKUP_ISK } from "@/lib/dropp";
import { formatDate, formatKr } from "@/lib/format";
import type { CheckoutDraft, Order } from "@/lib/orders";
import { WEEKLY_EVENTS } from "@/lib/events";

const DRAFT = "nc-draft";
const ORDERS = "nc-orders";
const EMPTY_DRAFT: CheckoutDraft = {
  name: "",
  email: "",
  phone: "",
  note: "",
  fulfillment: "pickup",
  droppPointId: null,
};
const EMPTY_ORDERS: Order[] = [];
const EMPTY_PROFILE = { name: "", email: "", phone: "" };
const EMPTY_NOTES: { game: string; email: string }[] = [];
const EMPTY_RSVP: { event: string; email: string; name: string }[] = [];

function reviveDraft(raw: string | null): CheckoutDraft {
  if (!raw) return EMPTY_DRAFT;
  try {
    return { ...EMPTY_DRAFT, ...(JSON.parse(raw) as CheckoutDraft) };
  } catch {
    return EMPTY_DRAFT;
  }
}

function reviveOrders(raw: string | null): Order[] {
  if (!raw) return EMPTY_ORDERS;
  try {
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : EMPTY_ORDERS;
  } catch {
    return EMPTY_ORDERS;
  }
}

function reviveProfile(raw: string | null) {
  if (!raw) return EMPTY_PROFILE;
  try {
    return { ...EMPTY_PROFILE, ...(JSON.parse(raw) as typeof EMPTY_PROFILE) };
  } catch {
    return EMPTY_PROFILE;
  }
}

function reviveNotes(raw: string | null) {
  if (!raw) return EMPTY_NOTES;
  try {
    const parsed = JSON.parse(raw) as { game: string; email: string }[];
    return Array.isArray(parsed) ? parsed : EMPTY_NOTES;
  } catch {
    return EMPTY_NOTES;
  }
}

function reviveRsvp(raw: string | null) {
  if (!raw) return EMPTY_RSVP;
  try {
    const parsed = JSON.parse(raw) as { event: string; email: string; name: string }[];
    return Array.isArray(parsed) ? parsed : EMPTY_RSVP;
  } catch {
    return EMPTY_RSVP;
  }
}

export function CartReview() {
  const t = useT();
  const { lines, setQty, remove, subtotal } = useCart();
  return (
    <div className="wrap page">
      <CheckoutSteps current={1} />
      <h1 className="text-5xl">{t("cartTitle")}</h1>
      {lines.length === 0 ? (
        <div className="receipt">
          <p>{t("cartEmpty")}</p>
          <p className="text-muted">{t("cartEmptyBody")}</p>
          <Link className="btn btn-gold" href="/shop">{t("browse")}</Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-[1.4fr_0.8fr]">
          <ul className="m-0 grid list-none gap-4 p-0">
            {lines.map((line) => (
              <li key={line.id} className="grid grid-cols-[5rem_1fr] gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={line.image} alt={line.alt} width={80} height={100} className="h-24 w-20 object-contain" />
                <div>
                  <Link href={`/product/${line.slug}`} className="line-clamp-2">{line.title}</Link>
                  <p className="price m-0">{formatKr(line.priceISK)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <label className="sr-only" htmlFor={`cart-${line.id}`}>{t("qtyFor", { name: line.title })}</label>
                    <input
                      id={`cart-${line.id}`}
                      className="select"
                      style={{ width: "5rem" }}
                      type="number"
                      min={1}
                      max={line.max}
                      value={line.qty}
                      onChange={(event) => setQty(line.id, Number(event.target.value))}
                    />
                    <button type="button" className="btn btn-ghost" onClick={() => remove(line.id)}>{t("remove")}</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="receipt h-fit">
            <h2 className="mt-0 text-2xl">{t("summary")}</h2>
            <p className="flex justify-between"><span>{t("subtotal")}</span><span className="price">{formatKr(subtotal)}</span></p>
            <p className="text-sm text-muted">{t("includesShip")}</p>
            <Link className="btn btn-gold w-full" href="/checkout/details">{t("continueDetails")}</Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export function DetailsForm() {
  const t = useT();
  const router = useRouter();
  const { lines } = useCart();
  const storedDraft = useLocalJson(DRAFT, EMPTY_DRAFT, reviveDraft);
  const profile = useLocalJson("nc-profile", EMPTY_PROFILE, reviveProfile);
  const [override, setDraft] = useState<CheckoutDraft | null>(null);
  const draft = override ?? {
    ...storedDraft,
    name: storedDraft.name || profile.name,
    email: storedDraft.email || profile.email,
    phone: storedDraft.phone || profile.phone,
  };
  const [error, setError] = useState("");

  const capital = DROPP_POINTS.filter((point) => point.x != null);
  const beyond = DROPP_POINTS.filter((point) => point.x == null);

  return (
    <div className="wrap page">
      <CheckoutSteps current={2} />
      <h1 className="text-5xl">{t("detailsTitle")}</h1>
      {lines.length === 0 ? (
        <p><Link href="/shop">{t("cartEmpty")}</Link></p>
      ) : (
        <form
          className="grid max-w-3xl gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.name.trim() || !draft.email.trim() || !draft.phone.trim()) {
              setError(t("contactRequired"));
              return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) {
              setError(t("emailInvalid"));
              return;
            }
            if (draft.fulfillment === "dropp" && !draft.droppPointId) {
              setError(t("pointRequired"));
              return;
            }
            writeLocal(DRAFT, draft);
            router.push("/checkout/payment");
          }}
        >
          <label className="field"><span>{t("name")}</span>
            <input required autoComplete="name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </label>
          <label className="field"><span>{t("email")}</span>
            <input required type="email" autoComplete="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} />
          </label>
          <label className="field"><span>{t("phone")}</span>
            <input required type="tel" autoComplete="tel" value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} />
          </label>
          <fieldset className="grid gap-2 border-0 p-0">
            <legend className="text-gold-2">{t("fulfillment")}</legend>
            <label className="flex gap-2">
              <input type="radio" name="fulfillment" checked={draft.fulfillment === "pickup"} onChange={() => setDraft({ ...draft, fulfillment: "pickup" })} />
              <span>{t("pickup")} · {t("pickupFree")}</span>
            </label>
            <label className="flex gap-2">
              <input type="radio" name="fulfillment" checked={draft.fulfillment === "dropp"} onChange={() => setDraft({ ...draft, fulfillment: "dropp" })} />
              <span>{t("dropp")} · {t("droppPrice")}</span>
            </label>
          </fieldset>
          {draft.fulfillment === "dropp" ? (
            <div>
              <p className="text-gold-2">{t("choosePoint")}</p>
              <p className="sample-note">{t("sampleDropp")}</p>
              <div className="map-board mb-3" role="group" aria-label={t("choosePoint")}>
                <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <path d="M8 62 C 20 40, 28 28, 40 30 C 48 18, 70 16, 88 28 C 96 48, 90 70, 74 82 C 58 92, 30 86, 16 74 Z" fill="rgba(183,228,255,0.08)" stroke="rgba(231,196,138,0.45)" />
                </svg>
                {capital.map((point, index) => (
                  <button
                    key={point.id}
                    type="button"
                    className="map-pin"
                    style={{ left: `${point.x}%`, top: `${point.y}%` }}
                    aria-pressed={draft.droppPointId === point.id}
                    aria-label={`${point.name}, ${point.area}`}
                    onClick={() => setDraft({ ...draft, droppPointId: point.id })}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              <div className="grid gap-2">
                {capital.map((point) => (
                  <label key={point.id} className="flex gap-2">
                    <input
                      type="radio"
                      name="dropp"
                      checked={draft.droppPointId === point.id}
                      onChange={() => setDraft({ ...draft, droppPointId: point.id })}
                    />
                    <span>{point.name} · {point.area}</span>
                  </label>
                ))}
                <p className="m-0 text-sm text-muted">{t("outsideCapital")}</p>
                {beyond.map((point) => (
                  <label key={point.id} className="flex gap-2">
                    <input
                      type="radio"
                      name="dropp"
                      checked={draft.droppPointId === point.id}
                      onChange={() => setDraft({ ...draft, droppPointId: point.id })}
                    />
                    <span>{point.name} · {point.area}</span>
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-muted">{SHOP.street}, {SHOP.postal} {SHOP.city}. {t("sameDay")}</p>
          )}
          <label className="field"><span>{t("note")}</span>
            <textarea value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} />
          </label>
          {error ? <p className="error" role="alert">{error}</p> : null}
          <div className="flex gap-2">
            <Link className="btn btn-ghost" href="/checkout">{t("back")}</Link>
            <button className="btn btn-gold" type="submit">{t("continuePayment")}</button>
          </div>
        </form>
      )}
    </div>
  );
}

export function PaymentForm() {
  const t = useT();
  const router = useRouter();
  const { lines, subtotal, clear } = useCart();
  const draft = useLocalJson(DRAFT, EMPTY_DRAFT, reviveDraft);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [card, setCard] = useState({ name: "", number: "", expiry: "", cvc: "" });

  const shipping = draft?.fulfillment === "dropp" ? DROPP_ISK : SHOP_PICKUP_ISK;
  const total = subtotal + shipping;

  return (
    <div className="wrap page">
      <CheckoutSteps current={3} />
      <h1 className="text-5xl">{t("paymentTitle")}</h1>
      <p className="lede">{t("demoWarning")}</p>
      <p className="text-sm text-muted">{t("testDecline")}</p>
      {lines.length === 0 ? (
        <p><Link href="/checkout/details">{t("back")}</Link></p>
      ) : (
        <form
          className="grid gap-6 md:grid-cols-[1fr_0.8fr]"
          onSubmit={async (event) => {
            event.preventDefault();
            setPending(true);
            setError("");
            const result = await placeOrder({
              lines: lines.map((line) => ({ id: line.id, qty: line.qty })),
              name: draft.name,
              email: draft.email,
              phone: draft.phone,
              note: draft.note,
              fulfillment: draft.fulfillment,
              droppPointId: draft.droppPointId,
              card,
            });
            setPending(false);
            if (!result.ok) {
              setError(result.message);
              return;
            }
            const orders = reviveOrders(window.localStorage.getItem(ORDERS));
            writeLocal(ORDERS, [result.order, ...orders]);
            clear();
            router.push(`/checkout/confirmed?order=${result.order.id}`);
          }}
        >
          <div className="grid gap-3">
            <p className="m-0 text-sm uppercase tracking-widest text-gold-2">{t("payWith")}</p>
            <label className="field"><span>{t("cardName")}</span>
              <input required autoComplete="cc-name" value={card.name} onChange={(event) => setCard({ ...card, name: event.target.value })} />
            </label>
            <label className="field"><span>{t("cardNumber")}</span>
              <input required inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={card.number} onChange={(event) => setCard({ ...card, number: event.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="field"><span>{t("expiry")}</span>
                <input required autoComplete="cc-exp" placeholder="MM/YY" value={card.expiry} onChange={(event) => setCard({ ...card, expiry: event.target.value })} />
              </label>
              <label className="field"><span>{t("cvc")}</span>
                <input required inputMode="numeric" autoComplete="cc-csc" value={card.cvc} onChange={(event) => setCard({ ...card, cvc: event.target.value })} />
              </label>
            </div>
            {error ? <p className="error" role="alert">{error}</p> : null}
            <div className="flex gap-2">
              <Link className="btn btn-ghost" href="/checkout/details">{t("back")}</Link>
              <button className="btn btn-gold" type="submit" disabled={pending}>{t("placeOrder")}</button>
            </div>
          </div>
          <aside className="receipt h-fit">
            <h2 className="mt-0 text-2xl">{t("summary")}</h2>
            <ul className="m-0 list-none p-0">
              {lines.map((line) => (
                <li key={line.id} className="flex justify-between gap-3 text-sm">
                  <span className="line-clamp-1">{line.qty}× {line.title}</span>
                  <span>{formatKr(line.priceISK * line.qty)}</span>
                </li>
              ))}
            </ul>
            <p className="flex justify-between"><span>{t("subtotal")}</span><span>{formatKr(subtotal)}</span></p>
            <p className="flex justify-between"><span>{t("shipping")}</span><span>{shipping === 0 ? t("free") : formatKr(shipping)}</span></p>
            <p className="flex justify-between text-xl"><span>{t("total")}</span><span className="price">{formatKr(total)}</span></p>
            <p className="text-sm text-muted">{draft.fulfillment === "dropp" ? t("dropp") : t("pickup")}</p>
          </aside>
        </form>
      )}
    </div>
  );
}

export function ConfirmedView() {
  const t = useT();
  const params = useSearchParams();
  const id = params.get("order");
  const orders = useLocalJson(ORDERS, EMPTY_ORDERS, reviveOrders);
  const order = orders.find((item) => item.id === id) ?? orders[0] ?? null;

  return (
    <div className="wrap page">
      <CheckoutSteps current={4} />
      <h1 className="text-5xl">{t("confirmedTitle")}</h1>
      <p className="lede">{t("confirmedBody")}</p>
      {!order ? (
        <p>{t("trackMissing")}</p>
      ) : (
        <article className="receipt max-w-xl">
          <p className="eyebrow">{t("orderNo")}</p>
          <p className="serif text-4xl">{order.id}</p>
          <p>{order.name} · {order.email}</p>
          <p>{order.fulfillment === "dropp" ? order.droppPointName : `${t("pickup")} · ${SHOP.street}`}</p>
          <ul className="list-none p-0">
            {order.lines.map((line) => (
              <li key={line.id} className="flex justify-between gap-3">
                <span>{line.qty}× {line.title}</span>
                <span>{formatKr(line.priceISK * line.qty)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between"><span>{t("shipping")}</span><span>{order.shippingISK === 0 ? t("free") : formatKr(order.shippingISK)}</span></p>
          <p className="flex justify-between text-xl"><span>{t("total")}</span><span className="price">{formatKr(order.totalISK)}</span></p>
          <p className="text-sm text-muted">{order.payment.brand} ···· {order.payment.last4} · {t("demoPaid")}</p>
          <div className="flex gap-2">
            <Link className="btn btn-gold" href={`/track-order?order=${order.id}`}>{t("track")}</Link>
            <Link className="btn btn-ghost" href="/shop">{t("backShop")}</Link>
          </div>
        </article>
      )}
    </div>
  );
}

export function TrackForm() {
  const t = useT();
  const params = useSearchParams();
  const [orderId, setOrderId] = useState(params.get("order") ?? "");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  return (
    <div className="wrap page max-w-xl">
      <h1 className="text-5xl">{t("trackTitle")}</h1>
      <p className="lede">{t("trackLede")}</p>
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const found = reviveOrders(window.localStorage.getItem(ORDERS)).find(
            (item) => item.id.toLowerCase() === orderId.trim().toLowerCase() && item.email.toLowerCase() === email.trim().toLowerCase(),
          );
          setOrder(found ?? null);
        }}
      >
        <label className="field"><span>{t("orderNo")}</span>
          <input required value={orderId} onChange={(event) => setOrderId(event.target.value)} />
        </label>
        <label className="field"><span>{t("email")}</span>
          <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <button className="btn btn-gold" type="submit">{t("trackCta")}</button>
      </form>
      {order === null ? <p className="error" role="status">{t("trackMissing")}</p> : null}
      {order ? (
        <article className="receipt mt-4">
          <p className="serif text-3xl">{order.id}</p>
          <p>{t("status")}: {t("demoPaid")}</p>
          <p>{order.fulfillment === "dropp" ? order.droppPointName : t("pickup")}</p>
          <p className="price">{formatKr(order.totalISK)}</p>
          <ul>
            {order.lines.map((line) => (
              <li key={line.id}>{line.qty}× {line.title}</li>
            ))}
          </ul>
        </article>
      ) : null}
    </div>
  );
}

export function AccountPanel() {
  const t = useT();
  const storedProfile = useLocalJson("nc-profile", EMPTY_PROFILE, reviveProfile);
  const [profileOverride, setProfile] = useState<typeof EMPTY_PROFILE | null>(null);
  const profile = profileOverride ?? storedProfile;
  const orders = useLocalJson(ORDERS, EMPTY_ORDERS, reviveOrders);
  const notes = useLocalJson("nc-notify", EMPTY_NOTES, reviveNotes);
  const rsvps = useLocalJson("nc-rsvp", EMPTY_RSVP, reviveRsvp);
  const [saved, setSaved] = useState(false);

  return (
    <div className="wrap page grid gap-8">
      <div>
        <h1 className="text-5xl">{t("accountTitle")}</h1>
        <p className="lede">{t("accountLede")}</p>
      </div>
      <form
        className="grid max-w-lg gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          writeLocal("nc-profile", profile);
          setSaved(true);
        }}
      >
        <label className="field"><span>{t("name")}</span>
          <input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} />
        </label>
        <label className="field"><span>{t("email")}</span>
          <input type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} />
        </label>
        <label className="field"><span>{t("phone")}</span>
          <input value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} />
        </label>
        <button className="btn btn-gold" type="submit">{t("save")}</button>
        {saved ? <p role="status">{t("accountSaved")}</p> : null}
      </form>
      <section>
        <h2>{t("orders")}</h2>
        {orders.length === 0 ? <p className="text-muted">{t("noOrders")}</p> : (
          <ul className="grid list-none gap-3 p-0">
            {orders.map((order) => (
              <li key={order.id} className="receipt">
                <Link href={`/track-order?order=${order.id}`}>{order.id}</Link>
                <span> · {formatKr(order.totalISK)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2>{t("notifies")}</h2>
        {notes.length === 0 ? <p className="text-muted">{t("noNotifies")}</p> : (
          <ul>{notes.map((note) => <li key={`${note.game}-${note.email}`}>{note.game} · {note.email}</li>)}</ul>
        )}
      </section>
      <section>
        <h2>{t("yourRsvps")}</h2>
        {rsvps.length === 0 ? <p className="text-muted">{t("noRsvps")}</p> : (
          <ul>{rsvps.map((rsvp) => <li key={`${rsvp.event}-${rsvp.email}`}>{rsvp.event} · {rsvp.email}</li>)}</ul>
        )}
      </section>
    </div>
  );
}

export function EventsBoard({ dates }: { dates: Record<string, string> }) {
  const t = useT();
  const { locale } = useI18n();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [done, setDone] = useState("");

  return (
    <div className="grid gap-4">
      {WEEKLY_EVENTS.map((event) => {
        const title = locale === "is" ? event.titleIs : event.titleEn;
        const day = locale === "is" ? event.weekdayIs : event.weekdayEn;
        const next = dates[event.id];
        return (
          <article key={event.id} className="receipt">
            <p className="eyebrow">{event.game}</p>
            <h2 className="m-0 text-3xl">{title}</h2>
            <p>
              {day} · {event.start}–{event.end}
              {next ? ` · ${t("nextDate")} ${formatDate(next, locale)}` : ""}
            </p>
            <p className="text-muted">{locale === "is" ? event.blurbIs : event.blurbEn}</p>
            <p>{event.entry === "free" ? t("freeEntry") : t("paidEntry")} · {t("capacity", { n: event.capacity })}</p>
            <p>{t("where")}: {SHOP.street}, {SHOP.city}</p>
          </article>
        );
      })}
      <form
        className="grid max-w-lg gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const eventId = String(form.get("event") || "");
          const entry = { event: eventId, email, name };
          const list = JSON.parse(window.localStorage.getItem("nc-rsvp") || "[]") as typeof entry[];
          list.push(entry);
          window.localStorage.setItem("nc-rsvp", JSON.stringify(list));
          setDone(t("seatSaved"));
        }}
      >
        <h2>{t("requestSeat")}</h2>
        <label className="field"><span>{t("events")}</span>
          <select name="event" required defaultValue={WEEKLY_EVENTS[1].id}>
            {WEEKLY_EVENTS.map((event) => (
              <option key={event.id} value={event.id}>{locale === "is" ? event.titleIs : event.titleEn}</option>
            ))}
          </select>
        </label>
        <label className="field"><span>{t("name")}</span>
          <input required value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="field"><span>{t("email")}</span>
          <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <button className="btn btn-gold" type="submit">{t("requestSeat")}</button>
        {done ? <p role="status">{done}</p> : null}
        <p>
          <a className="btn btn-ghost" href={`mailto:${SHOP.email}?subject=Seat%20request`}>{t("openMail")}</a>
        </p>
      </form>
    </div>
  );
}

export function MessageForm({ kind }: { kind: "contact" | "sell" }) {
  const t = useT();
  const [ready, setReady] = useState("");
  const [fields, setFields] = useState({ name: "", email: "", subject: kind === "sell" ? "Buylist" : "", message: "" });

  const mailto = `mailto:${SHOP.email}?subject=${encodeURIComponent(fields.subject || (kind === "sell" ? "Buylist" : "Shop"))}&body=${encodeURIComponent(`${fields.name}\n${fields.email}\n\n${fields.message}`)}`;

  return (
    <form
      className="grid max-w-xl gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const key = kind === "sell" ? "nc-sell" : "nc-contact";
        const list = JSON.parse(window.localStorage.getItem(key) || "[]") as unknown[];
        list.push({ ...fields, at: new Date().toISOString() });
        window.localStorage.setItem(key, JSON.stringify(list));
        setReady(mailto);
      }}
    >
      <label className="field"><span>{t("name")}</span>
        <input required value={fields.name} onChange={(event) => setFields({ ...fields, name: event.target.value })} />
      </label>
      <label className="field"><span>{t("email")}</span>
        <input required type="email" value={fields.email} onChange={(event) => setFields({ ...fields, email: event.target.value })} />
      </label>
      <label className="field"><span>{t("subject")}</span>
        <input required value={fields.subject} onChange={(event) => setFields({ ...fields, subject: event.target.value })} />
      </label>
      <label className="field"><span>{t("message")}</span>
        <textarea required value={fields.message} onChange={(event) => setFields({ ...fields, message: event.target.value })} />
      </label>
      <button className="btn btn-gold" type="submit">{kind === "sell" ? t("quote") : t("send")}</button>
      {ready ? (
        <p role="status">
          {t("formReady")}{" "}
          <a href={ready}>{t("openMail")}</a>
        </p>
      ) : null}
    </form>
  );
}
