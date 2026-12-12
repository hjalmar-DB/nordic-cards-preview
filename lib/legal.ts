export type LegalSlug = "privacy" | "terms" | "refund-policy" | "shipping-policy" | "cookies";

export type LegalDoc = {
  slug: LegalSlug;
  titleEn: string;
  titleIs: string;
  en: string[];
  is: string[];
};

export const LEGAL: LegalDoc[] = [
  {
    slug: "privacy",
    titleEn: "Privacy",
    titleIs: "Persónuvernd",
    en: [
      "Nordiccardsngames ehf, Ármúli 29, 108 Reykjavík (VSK 148883) is the controller. Contact nordiccardsngames@gmail.com or +354 765 0289.",
      "We use your name, email, phone and delivery choice to pack and hand over an order. A kennitala is asked only when an invoice or a carrier requires it. Card numbers are not stored on this site. The demo gateway forgets the number after the check. A live Teya page would collect the card on Teya’s side.",
      "Optional news email is sent only if you tick the box. You can unsubscribe by writing to the shop. Analytics cookies are not set in this build. Essential storage keeps the cart on your device.",
      "You can ask for a copy, a correction or deletion of order messages we still hold. Complaints can go to Persónuvernd.",
    ],
    is: [
      "Nordiccardsngames ehf, Ármúli 29, 108 Reykjavík (VSK 148883) er ábyrgðaraðili. Netfang nordiccardsngames@gmail.com, sími +354 765 0289.",
      "Nafn, netfang, sími og afhending eru notuð til að pakka og afhenda pöntun. Kennitala er aðeins beðin ef reikningur eða flytjandi krefst hennar. Kortanúmer eru ekki geymd. Prufugáttin gleymir númerinu eftir athugun. Teya sæi um kortið á sinni síðu.",
      "Fréttapóstur fer aðeins ef hakað er við. Hægt er að afskrá sig með pósti. Engar greiningarkökur eru settar í þessari útgáfu. Nauðsynleg geymsla heldur körfunni á tækinu þínu.",
      "Þú getur beðið um afrit, leiðréttingu eða eyðingu. Kvörtun má senda til Persónuverndar.",
    ],
  },
  {
    slug: "terms",
    titleEn: "Terms",
    titleIs: "Skilmálar",
    en: [
      "These terms cover orders from Nordiccardsngames ehf. The shop sells within Iceland only. Prices are in ISK and include 24% VSK.",
      "A listing is an offer while it shows as in stock, low stock or pre-order. If an item cannot be supplied, the order is refunded in full. Large orders may be reviewed before they leave the shop.",
      "Cards are sold as authentic. Sealed product is checked before dispatch. A graded card later proved counterfeit is refunded or replaced.",
      "Orders can be cancelled before they are packed. Write as soon as you can. Cancelling a pre-order after it has been packed for release day is not guaranteed.",
    ],
    is: [
      "Skilmálarnir gilda um pantanir hjá Nordiccardsngames ehf. Verslað er aðeins innan Íslands. Verð eru í ISK og innifela 24% VSK.",
      "Vara í boði meðan hún er til, lítið eftir eða í forpöntun. Ef vara fæst ekki er endurgreitt að fullu. Stórar pantanir kunna að vera yfirfarnar áður en þær fara.",
      "Spil eru seld sem ekta. Lokaðar vörur eru skoðaðar fyrir sendingu. Gráðað spjald sem reynist falsað er endurgreitt eða skipt.",
      "Hætta má við áður en pakkað er. Skrifaðu eins fljótt og hægt er.",
    ],
  },
  {
    slug: "refund-policy",
    titleEn: "Returns and refunds",
    titleIs: "Skil og endurgreiðslur",
    en: [
      "Sealed product is not returnable once it has shipped, because it is checked sealed before it leaves. The wrong item, or an item damaged in transit, is replaced or refunded.",
      "Singles and slabs can be returned within 24 hours of delivery if they are in the same condition. Email the order number, what is wrong, and a photo. You can also bring the item to Ármúli 29.",
      "The shop covers return shipping on a claim it accepts. Refunds go back to the original payment method within two business days of the decision.",
      "If a listed item is unavailable, the charge for that line is refunded in full.",
    ],
    is: [
      "Lokaðar vörur eru ekki skilanlegar eftir að þær eru sendar, því innsiglið er skoðað áður. Röng vara eða vara sem skemmist í flutningi er skipt eða endurgreidd.",
      "Stök spil og slabb má skila innan 24 klukkustunda ef ástandið er óbreytt. Sendu pöntunarnúmer, lýsingu og mynd, eða komdu með vöruna á Ármúla 29.",
      "Verslunin greiðir skil ef hún samþykkir kröfuna. Endurgreiðsla fer á upphaflega greiðsluleið innan tveggja virkra daga frá ákvörðun.",
      "Ef vara er ekki til er sú lína endurgreidd að fullu.",
    ],
  },
  {
    slug: "shipping-policy",
    titleEn: "Shipping",
    titleIs: "Sendingar",
    en: [
      "We deliver inside Iceland only. Orders are packed at Ármúli 29, usually within one business day, weekends included when the shop is open for events.",
      "Shop pickup at Ármúli 29 is free. Same-day pickup is available on orders confirmed while the counter is open (Mon–Fri 12:00–18:00).",
      "Dropp pickup is 1.250 kr. per order. You choose the point at checkout. Parcels are tracked. Delivery inside Iceland is typically 24–48 hours after dispatch.",
      "Parcels are insured up to 80.000 kr. Pre-orders ship on the day the product reaches the shop. A lost or damaged parcel is replaced or refunded once the carrier confirms it.",
    ],
    is: [
      "Aðeins sent innan Íslands. Pakkað á Ármúla 29, yfirleitt innan eins virks dags.",
      "Afhending í verslun er ókeypis. Sama dags afhending á pöntunum sem staðfestast meðan afgreiðsla er opin (mán–fös 12:00–18:00).",
      "Dropp kostar 1.250 kr. á pöntun. Þú velur stað í greiðslu. Sendingar eru rekjanlegar. Innanlands tekur það yfirleitt 24–48 klukkustundir eftir að sent er.",
      "Tryggt upp í 80.000 kr. Forpantanir fara á útgáfudegi þegar varan kemur í verslun. Týnd eða skemmd sending er skipt eða endurgreidd þegar flytjandi staðfestir.",
    ],
  },
  {
    slug: "cookies",
    titleEn: "Cookies",
    titleIs: "Vafrakökur",
    en: [
      "The shop keeps your cart, checkout draft and language on this device (local storage). That is essential and does not follow you across sites.",
      "Choosing “Accept” stores a preference for a future analytics tool. This build does not load analytics, advertising or payment-provider cookies.",
      "You can clear the choice by removing site data in the browser. The bar will show again on the next visit.",
    ],
    is: [
      "Verslunin geymir körfu, drög að greiðslu og tungumál á þessu tæki. Það er nauðsynlegt og fylgir þér ekki milli vefja.",
      "„Samþykkja“ vistar val fyrir greiningartól síðar. Þessi útgáfa hleður hvorki greiningu, auglýsingum né greiðslukökum.",
      "Þú getur hreinsað valið með því að eyða gögnum síðunnar. Borðinn birtist aftur í næstu heimsókn.",
    ],
  },
];

export function legalDoc(slug: string): LegalDoc | undefined {
  return LEGAL.find((doc) => doc.slug === slug);
}
