export type WeeklyEvent = {
  id: string;
  /** 0 Sunday … 6 Saturday */
  weekday: number;
  weekdayEn: string;
  weekdayIs: string;
  start: string;
  end: string;
  game: string;
  titleEn: string;
  titleIs: string;
  formatEn: string;
  formatIs: string;
  entry: "free" | "paid";
  blurbEn: string;
  blurbIs: string;
  capacity: number;
};

/**
 * Standing weekend program at Ármúli 29.
 * The live site promises Swiss rounds every weekend and then leaves /events empty.
 * Dates shown in the UI are the next real occurrence of each weekday.
 */
export const WEEKLY_EVENTS: WeeklyEvent[] = [
  {
    id: "friday-meetup",
    weekday: 5,
    weekdayEn: "Friday",
    weekdayIs: "Föstudagur",
    start: "17:30",
    end: "20:30",
    game: "Open",
    titleEn: "Community meetup",
    titleIs: "Samfélagskvöld",
    formatEn: "Casual play, rotating game",
    formatIs: "Óformlegir leikir, leikur vikunnar",
    entry: "free",
    blurbEn: "Free table space. Bring a deck, borrow sleeves, meet the regulars.",
    blurbIs: "Ókeypis borð. Komdu með stokk, fáðu lánaðar ermar og kynntu þig.",
    capacity: 24,
  },
  {
    id: "saturday-pokemon",
    weekday: 6,
    weekdayEn: "Saturday",
    weekdayIs: "Laugardagur",
    start: "12:00",
    end: "16:00",
    game: "Pokémon",
    titleEn: "Pokémon Swiss",
    titleIs: "Pokémon Swiss",
    formatEn: "Swiss rounds",
    formatIs: "Swiss-umferðir",
    entry: "paid",
    blurbEn: "Paid entry funds the prize pool. Standard or expanded, called on the night.",
    blurbIs: "Þátttökugjald rennur í verðlaunapottinn. Snið tilkynnt á kvöldinu.",
    capacity: 32,
  },
  {
    id: "saturday-onepiece",
    weekday: 6,
    weekdayEn: "Saturday",
    weekdayIs: "Laugardagur",
    start: "16:30",
    end: "20:30",
    game: "One Piece",
    titleEn: "One Piece Swiss",
    titleIs: "One Piece Swiss",
    formatEn: "Swiss rounds",
    formatIs: "Swiss-umferðir",
    entry: "paid",
    blurbEn: "East blue to new world. Paid entry, prize support from the pot.",
    blurbIs: "Greitt sæti. Verðlaun koma úr pottinum.",
    capacity: 24,
  },
  {
    id: "sunday-yugioh",
    weekday: 0,
    weekdayEn: "Sunday",
    weekdayIs: "Sunnudagur",
    start: "13:00",
    end: "17:30",
    game: "Yu-Gi-Oh!",
    titleEn: "Yu-Gi-Oh! Swiss",
    titleIs: "Yu-Gi-Oh! Swiss",
    formatEn: "Swiss rounds, advanced",
    formatIs: "Swiss-umferðir, advanced",
    entry: "paid",
    blurbEn: "Advanced format. Paid entry funds the prize pool. Judge on site.",
    blurbIs: "Advanced-snið. Þátttökugjald rennur í pottinn. Dómari á staðnum.",
    capacity: 24,
  },
];

export function nextOccurrence(weekday: number, from: Date): Date {
  const date = new Date(from);
  date.setHours(12, 0, 0, 0);
  const delta = (weekday - date.getDay() + 7) % 7;
  date.setDate(date.getDate() + delta);
  if (delta === 0 && from.getHours() >= 21) {
    date.setDate(date.getDate() + 7);
  }
  return date;
}
