import type { Metadata } from "next";
import { LocaleSwitch, T } from "@/components/i18n";
import { SHOP } from "@/lib/dropp";

export const metadata: Metadata = {
  title: "About",
  description: "Nordic Cards & Games, run by collectors at Ármúli 29 in Reykjavík.",
};

export default function AboutPage() {
  return (
    <div className="wrap page max-w-3xl">
      <p className="eyebrow"><T k="aboutKicker" /></p>
      <h1 className="text-5xl"><T k="aboutTitle" /></h1>
      <LocaleSwitch
        en={
          <div>
            <p>Nordic Cards & Games is run by collectors. Every order is packed by hand at Ármúli 29. Sealed product is checked before it leaves. Singles are read on the HP / MP / LP / NM / M scale, and slabs are sold with the cert in view.</p>
            <p>The shop is {SHOP.legalName}. Cardmarket Pro since 2022, with a public record of 3,000+ sales and a 100% rating, plus years on TCGplayer. The counter is open {SHOP.hours}, {SHOP.hoursNote}. Weekend tables are for Swiss rounds and a free Friday meetup.</p>
            <p>Prices include 24% VSK. Pickup at the shop is free. Dropp starts at 1.250 kr. Parcels are tracked and insured up to 80.000 kr.</p>
          </div>
        }
        is={
          <div>
            <p>Nordic Cards & Games er rekin af söfnurum. Hver pöntun er pökkuð í höndunum á Ármúla 29. Lokaðar vörur eru skoðaðar áður en þær fara. Stök spil eru metin á HP / MP / LP / NM / M kvarða og slabb eru seld með skírteinið sýnilegt.</p>
            <p>Verslunin er {SHOP.legalName}. Cardmarket Pro frá 2022, með yfir 3.000 sölur og 100% einkunn, auk ára á TCGplayer. Afgreiðsla er opin {SHOP.hours}. Um helgar eru Swiss-mót og ókeypis föstudagskvöld.</p>
            <p>Verð innifela 24% VSK. Afhending í verslun er ókeypis. Dropp byrjar á 1.250 kr. Sendingar eru rekjanlegar og tryggðar upp í 80.000 kr.</p>
          </div>
        }
      />
      <dl className="grid gap-2">
        <div><dt className="text-gold-2">{SHOP.legalName}</dt><dd className="m-0">{SHOP.vat}</dd></div>
        <div><dt className="text-gold-2">Address</dt><dd className="m-0">{SHOP.street}, {SHOP.postal} {SHOP.city}</dd></div>
        <div><dt className="text-gold-2">Email</dt><dd className="m-0"><a href={`mailto:${SHOP.email}`}>{SHOP.email}</a></dd></div>
        <div><dt className="text-gold-2">Phone</dt><dd className="m-0"><a href={SHOP.phoneHref}>{SHOP.phone}</a></dd></div>
      </dl>
    </div>
  );
}
