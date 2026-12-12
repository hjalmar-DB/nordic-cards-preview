import type { Metadata } from "next";
import { T } from "@/components/i18n";
import { MessageForm } from "@/components/purchase";
import { SHOP } from "@/lib/dropp";

export const metadata: Metadata = {
  title: "Sell your cards",
  description: "Sell sealed product, singles or graded slabs to Nordic Cards & Games in Reykjavík.",
};

const blocks = [
  ["sealedBuy", "sealedBuyBody"],
  ["singlesBuy", "singlesBuyBody"],
  ["slabsBuy", "slabsBuyBody"],
] as const;

const scale = [
  ["hp", "hpBody"],
  ["mp", "mpBody"],
  ["lp", "lpBody"],
  ["nm", "nmBody"],
  ["mint", "mintBody"],
] as const;

export default function SellPage() {
  return (
    <div className="wrap page">
      <p className="eyebrow">{SHOP.city}</p>
      <h1 className="text-5xl"><T k="sellTitle" /></h1>
      <p className="lede"><T k="sellLede" /></p>
      <p>
        <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a>
        {" · "}
        <a href={SHOP.phoneHref}>{SHOP.phone}</a>
      </p>
      <div className="grid gap-3 md:grid-cols-3">
        {blocks.map(([title, body]) => (
          <article key={title} className="rounded-2xl border border-line p-4">
            <h2 className="text-2xl"><T k={title} /></h2>
            <p className="text-muted"><T k={body} /></p>
          </article>
        ))}
      </div>
      <h2 className="mt-8"><T k="condition" /></h2>
      <div className="grid gap-3 md:grid-cols-5">
        {scale.map(([title, body]) => (
          <article key={title}>
            <h3 className="text-xl"><T k={title} /></h3>
            <p className="text-sm text-muted"><T k={body} /></p>
          </article>
        ))}
      </div>
      <div className="mt-8">
        <MessageForm kind="sell" />
      </div>
    </div>
  );
}
