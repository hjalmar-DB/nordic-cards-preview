import type { Metadata } from "next";
import { T } from "@/components/i18n";
import { MessageForm } from "@/components/purchase";
import { SHOP } from "@/lib/dropp";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email, phone and visit Nordic Cards & Games at Ármúli 29, Reykjavík.",
};

export default function ContactPage() {
  return (
    <div className="wrap page grid gap-8 md:grid-cols-2">
      <div>
        <h1 className="text-5xl"><T k="contactTitle" /></h1>
        <p className="lede"><T k="contactLede" /></p>
        <dl className="grid gap-3">
          <div>
            <dt className="text-gold-2">{tLabel()}</dt>
            <dd className="m-0"><a href={SHOP.phoneHref}>{SHOP.phone}</a><br />{SHOP.hours} · {SHOP.hoursNote}</dd>
          </div>
          <div>
            <dt className="text-gold-2">Email</dt>
            <dd className="m-0"><a href={`mailto:${SHOP.email}`}>{SHOP.email}</a></dd>
          </div>
          <div>
            <dt className="text-gold-2">Visit</dt>
            <dd className="m-0">
              <a href={SHOP.map}>{SHOP.street}, {SHOP.postal} {SHOP.city}</a>
              <br />{SHOP.coords}
            </dd>
          </div>
          <div>
            <dt className="text-gold-2">Community</dt>
            <dd className="m-0"><a href={SHOP.facebook}>Facebook</a></dd>
          </div>
        </dl>
      </div>
      <MessageForm kind="contact" />
    </div>
  );
}

function tLabel() {
  return "Phone";
}
