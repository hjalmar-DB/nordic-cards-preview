import assert from "node:assert/strict";
import { test } from "node:test";
import { checkCard, luhnOk } from "../lib/payments/card";
import { formatKr } from "../lib/format";
import { releasePhase } from "../lib/releases";
import { normalizeStock } from "../lib/stock";
import { cleanTitle } from "../lib/titles";
import { calendar, countForGame, filterProducts, getProducts } from "../lib/catalog";

const now = new Date("2026-12-11T15:00:00Z");

test("prices use Icelandic grouping", () => {
  assert.equal(formatKr(1250), "1.250 kr.");
  assert.equal(formatKr(12000), "12.000 kr.");
  assert.equal(formatKr(3900000), "3.900.000 kr.");
});

test("titles lose pre-sale noise and duplicated segments", () => {
  assert.equal(
    cleanTitle("Starter Deck 38: Baroque Works - ST-38 Pre sale"),
    "Starter Deck 38: Baroque Works — ST-38",
  );
  assert.equal(
    cleanTitle("Set Sail Deck Set - Set Sail Deck Set (SD01)"),
    "Set Sail Deck Set (SD01)",
  );
  assert.equal(cleanTitle("Origins - Booster Display - Origins"), "Origins — Booster Display");
  assert.equal(cleanTitle('YELLOW Eustass"Captain"Kid'), "YELLOW Eustass “Captain” Kid");
  assert.equal(
    cleanTitle("Paramount War - Booster Pack  (OP02)"),
    "Paramount War — Booster Pack (OP02)",
  );
  assert.equal(cleanTitle("30th Celebration Booster Bundle Pre Sale"), "30th Celebration Booster Bundle");
});

test("stock labels collapse to one enum", () => {
  assert.equal(normalizeStock("Instock", 6, false), "in_stock");
  assert.equal(normalizeStock("In stocks", 4, false), "in_stock");
  assert.equal(normalizeStock("Ingame", 8, false), "in_stock");
  assert.equal(normalizeStock("In stock", 4, false), "in_stock");
  assert.equal(normalizeStock("One available", 1, false), "low_stock");
  assert.equal(normalizeStock("Low stock", 8, false), "low_stock");
  assert.equal(normalizeStock("In stock", 1, false), "low_stock");
  assert.equal(normalizeStock("In stock", 4, true), "preorder");
  assert.equal(normalizeStock("In stock", 0, false), "out_of_stock");
});

test("already released sets are not the next release", () => {
  assert.equal(releasePhase("2026-12-18", now), "upcoming");
  assert.equal(releasePhase("2026-11-06", now), "out_now");
  assert.equal(releasePhase("2026-10-23", now), "out_now");
  assert.equal(releasePhase("2026-09-16", now), "out_now");
  assert.equal(releasePhase("2026-12-11", now), "out_now");
  const items = calendar(now);
  assert.equal(items[0].phase, "upcoming");
  assert.ok(items.filter((item) => item.phase === "out_now").every((item) => item.date < "2026-12-11"));
  assert.equal(
    items.some((item) => item.phase === "out_now" && item.date < "2026-12-11"),
    true,
  );
});

test("empty worlds stay empty and stock labels are normalized", () => {
  assert.equal(countForGame("digimon"), 0);
  assert.equal(countForGame("magic-the-gathering"), 0);
  assert.ok(countForGame("pokemon") > 0);
  const products = getProducts();
  assert.equal(products.length, 94);
  assert.ok(countForGame("basketball") > 0);
  assert.ok(countForGame("one-piece") > 0);
  assert.ok(products.every((product) => product.images.length > 0 && product.images.every((image) => image.alt.length > 10)));
  assert.ok(
    products.every((product) =>
      ["in_stock", "low_stock", "preorder", "out_of_stock"].includes(product.stock),
    ),
  );
  assert.equal(products.some((product) => /pre[\s-]?sale/i.test(product.title)), false);
});

test("price bands and in-stock filter stay honest", () => {
  const under = filterProducts({ price: "under-5000" });
  assert.ok(under.length > 0);
  assert.ok(under.every((product) => product.priceISK < 5000));
  const mid = filterProducts({ price: "5000-15000" });
  assert.ok(mid.every((product) => product.priceISK >= 5000 && product.priceISK <= 15000));
  const high = filterProducts({ price: "over-15000" });
  assert.ok(high.every((product) => product.priceISK > 15000));
  const available = filterProducts({ stock: "available" });
  assert.ok(available.every((product) => product.stock === "in_stock" || product.stock === "low_stock"));
});

test("demo cards pass or decline on purpose", () => {
  assert.equal(luhnOk("4242424242424242"), true);
  assert.equal(luhnOk("4242424242424241"), false);
  const ok = checkCard({
    number: "4242 4242 4242 4242",
    expiry: "12/30",
    cvc: "123",
    name: "Test Buyer",
  });
  assert.equal(ok.ok, true);
  if (ok.ok) assert.equal(ok.last4, "4242");
  const declined = checkCard({
    number: "4000000000000002",
    expiry: "12/30",
    cvc: "123",
    name: "Test Buyer",
  });
  assert.equal(declined.ok, false);
});
