import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { T } from "@/components/i18n";
import { EventsBoard } from "@/components/purchase";
import { SHOP } from "@/lib/dropp";
import { nextOccurrence, WEEKLY_EVENTS } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events",
  description: "Weekend Swiss tournaments and a free Friday meetup at Ármúli 29, Reykjavík.",
};

export default function EventsPage() {
  return (
    <div className="wrap page">
      <p className="eyebrow"><T k="weekendKicker" /></p>
      <h1 className="text-5xl"><T k="eventsTitle" /></h1>
      <p className="lede"><T k="eventsLede" /></p>
      <p className="sample-note"><T k="sampleSchedule" /></p>
      <p className="text-muted">{SHOP.street}, {SHOP.postal} {SHOP.city}. <T k="prerelease" /></p>
      <Suspense fallback={<div className="skeleton" />}>
        <EventsLive />
      </Suspense>
      <section className="mt-8">
        <h2><T k="rules" /></h2>
        <ul>
          <li><T k="rule1" /></li>
          <li><T k="rule2" /></li>
          <li><T k="rule3" /></li>
          <li><T k="rule4" /></li>
        </ul>
      </section>
    </div>
  );
}

async function EventsLive() {
  await connection();
  const now = new Date();
  const dates = Object.fromEntries(
    WEEKLY_EVENTS.map((event) => [event.id, nextOccurrence(event.weekday, now).toISOString()]),
  );
  return <EventsBoard dates={dates} />;
}
