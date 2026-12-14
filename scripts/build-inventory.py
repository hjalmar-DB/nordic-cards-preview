"""Build the shop snapshot and web images from inventory-source photos and sealed market values.

Prices are provisional shop asks. USD values for sealed product come from the
owner's portfolio screenshots (14 Dec 2026). Singles use published raw near-mint
market figures where looked up, and a conservative market estimate otherwise.
ISK uses the Central Bank of Iceland USD reference rate for 14 Dec 2026: 127.21.
"""

from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "inventory-source"
PUBLIC = ROOT / "public" / "inventory"
OUT = ROOT / "data" / "products.snapshot.json"
RATE = 127.21  # Central Bank of Iceland, USD/ISK, 2026-12-14

SEARCH_URL = "https://mp-search-api.tcgplayer.com/v1/search/request?q={q}&isList=false"
SEARCH_BODY = {
    "algorithm": "sales_dismax",
    "from": 0,
    "size": 8,
    "filters": {"term": {}, "range": {}, "match": {}},
    "listingSearch": {
        "filters": {
            "term": {"sellerStatus": "Live", "channelId": 0},
            "range": {"quantity": {"gte": 1}},
            "exclude": {"channelExclusion": 0},
        }
    },
    "context": {"cart": {}, "shippingCountry": "US", "userProfile": {}},
    "settings": {"useFuzzySearch": True, "didYouMean": {}},
    "sort": {},
}


def retail(usd: float) -> int:
    raw = usd * RATE
    step = 5000 if raw >= 100_000 else 1000 if raw >= 20_000 else 500
    base = int(round(raw / step) * step)
    pretty = base - 10 if base >= 1000 else base
    return max(990, pretty)


def price_label(isk: int) -> str:
    grouped = f"{isk:,}".replace(",", ".")
    return f"{grouped} kr."


def slugify(value: str) -> str:
    text = value.lower()
    for src, dst in {
        "é": "e",
        "ó": "o",
        "á": "a",
        "í": "i",
        "ð": "d",
        "þ": "th",
        "æ": "ae",
        "ö": "o",
        "ü": "u",
    }.items():
        text = text.replace(src, dst)
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")


def crop_card(image: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    edges = cv2.Canny(blur, 25, 90)
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (11, 11))
    closed = cv2.dilate(edges, kernel, iterations=2)
    closed = cv2.morphologyEx(closed, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return image
    contour = max(contours, key=cv2.contourArea)
    rect = cv2.minAreaRect(contour)
    (center_x, center_y), (width, height), angle = rect
    if width >= height:
        angle += 90
    if abs(angle) > 12:
        angle = 0
    if abs(angle) > 0.6:
        matrix = cv2.getRotationMatrix2D((center_x, center_y), angle, 1)
        image = cv2.warpAffine(
            image,
            matrix,
            (image.shape[1], image.shape[0]),
            flags=cv2.INTER_CUBIC,
            borderMode=cv2.BORDER_REPLICATE,
        )
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        blur = cv2.GaussianBlur(gray, (5, 5), 0)
        edges = cv2.Canny(blur, 25, 90)
        closed = cv2.dilate(edges, kernel, iterations=2)
        closed = cv2.morphologyEx(closed, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
        contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        contour = max(contours, key=cv2.contourArea)
    x, y, w, h = cv2.boundingRect(contour)
    pad = 4
    x, y = max(0, x + pad), max(0, y + pad)
    w = min(image.shape[1] - x, w - 2 * pad)
    h = min(image.shape[0] - y, h - 2 * pad)
    if w < 80 or h < 80:
        return image
    return image[y : y + h, x : x + w]


def fit_long(image: np.ndarray, long_side: int) -> np.ndarray:
    height, width = image.shape[:2]
    scale = long_side / max(height, width)
    if abs(scale - 1) < 0.02:
        return image
    size = (max(1, int(round(width * scale))), max(1, int(round(height * scale))))
    interp = cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC
    return cv2.resize(image, size, interpolation=interp)


def write_webp(image: np.ndarray, path: Path, long_side: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fitted = fit_long(image, long_side)
    ok = cv2.imwrite(str(path), fitted, [cv2.IMWRITE_WEBP_QUALITY, 82])
    if not ok:
        raise RuntimeError(f"failed to write {path}")


def export_pair(game: str, slug: str, front_file: str, back_file: str) -> list[str]:
    folder = SOURCE / {
        "pokemon": "pokemon-singles",
        "one-piece": "onepiece-singles",
        "basketball": "basketball-singles",
    }[game]
    urls = []
    for role, filename in (("front", front_file), ("back", back_file)):
        image = cv2.imread(str(folder / filename))
        if image is None:
            raise RuntimeError(f"missing {folder / filename}")
        cropped = crop_card(image)
        stem = PUBLIC / game / f"{slug}-{role}"
        write_webp(cropped, stem.with_suffix(".webp"), 1200)
        write_webp(cropped, PUBLIC / game / f"{slug}-{role}-thumb.webp", 400)
        urls.append(f"/inventory/{game}/{slug}-{role}.webp")
    return urls


def search_products(query: str) -> list[dict]:
    body = json.loads(json.dumps(SEARCH_BODY))
    request = urllib.request.Request(
        SEARCH_URL.format(q=urllib.parse.quote(query)),
        data=json.dumps(body).encode(),
        headers={"content-type": "application/json", "accept": "application/json", "user-agent": "TCG101-catalog/1.0"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        payload = json.loads(response.read().decode())
    return payload["results"][0]["results"]


def pick_product(query: str, must: list[str], avoid: list[str]) -> dict | None:
    try:
        hits = search_products(query)
    except Exception as error:  # noqa: BLE001
        print("  search failed", query, error)
        return None
    best = None
    best_score = 0
    for hit in hits:
        name = hit.get("productName") or ""
        lowered = name.lower()
        if "code card" in lowered or "sleeves" in lowered:
            continue
        if "display" in lowered and "display" not in query.lower():
            continue
        if any(token.lower() in lowered for token in avoid):
            continue
        if any(token.lower() not in lowered for token in must):
            continue
        score = sum(1 for token in re.findall(r"[a-z0-9]+", query.lower()) if token in lowered)
        if "case" in lowered and "case" not in query.lower():
            continue
        if score > best_score:
            best = hit
            best_score = score
    return best


def download_official(product_id: int, dest: Path) -> bool:
    for suffix in ("_in_1000x1000.jpg", "_200w.jpg"):
        url = f"https://tcgplayer-cdn.tcgplayer.com/product/{product_id}{suffix}"
        try:
            request = urllib.request.Request(url, headers={"user-agent": "TCG101-catalog/1.0"})
            with urllib.request.urlopen(request, timeout=30) as response:
                data = response.read()
            if len(data) < 4000:
                continue
            dest.parent.mkdir(parents=True, exist_ok=True)
            tmp = dest.with_suffix(".src")
            tmp.write_bytes(data)
            image = cv2.imread(str(tmp))
            tmp.unlink(missing_ok=True)
            if image is None:
                continue
            write_webp(image, dest, 1200)
            write_webp(image, dest.with_name(dest.stem + "-thumb.webp"), 400)
            return True
        except Exception as error:  # noqa: BLE001
            print("  image fail", url, error)
    return False


def placeholder(title: str, dest: Path, accent: tuple[int, int, int]) -> None:
    canvas = np.full((1200, 900, 3), (22, 18, 28), np.uint8)
    cv2.rectangle(canvas, (36, 36), (864, 1164), accent, 3)
    cv2.putText(canvas, "TCG101", (70, 140), cv2.FONT_HERSHEY_SIMPLEX, 1.4, accent, 2, cv2.LINE_AA)
    words = title.split()
    lines: list[str] = []
    current = ""
    for word in words:
        trial = f"{current} {word}".strip()
        if len(trial) > 22 and current:
            lines.append(current)
            current = word
        else:
            current = trial
    if current:
        lines.append(current)
    y = 520 - 28 * len(lines)
    for line in lines[:8]:
        cv2.putText(canvas, line, (70, y), cv2.FONT_HERSHEY_SIMPLEX, 1.15, (236, 230, 220), 2, cv2.LINE_AA)
        y += 64
    write_webp(canvas, dest, 1200)
    write_webp(canvas, dest.with_name(dest.stem + "-thumb.webp"), 400)


def item(
    *,
    slug: str,
    title: str,
    title_is_text: str,
    game: str,
    category: str,
    set_name: str,
    usd: float,
    qty: int,
    description: str,
    description_is_text: str,
    images: list[str],
    condition: str,
    sku: str,
) -> dict:
    isk = retail(usd)
    return {
        "id": f"prd-{sku.lower()}",
        "slug": slug,
        "title": title,
        "titleIs": title_is_text,
        "game": game,
        "category": category,
        "set": set_name,
        "sku": sku,
        "price": price_label(isk),
        "priceISK": isk,
        "stock": "In stock",
        "stockCount": qty,
        "description": description,
        "descriptionIs": description_is_text,
        "realImageUrl": images[0],
        "imageUrls": images,
        "preorder": False,
        "saleStartsAt": None,
        "releaseAt": None,
        "maxPerCustomer": None,
        "available": True,
        "condition": condition,
        "pricingStatus": "provisional",
        "marketUsd": round(usd, 2),
    }


SINGLES = [
    # Pokémon — backs are the standard card back, paired one-to-one with the unused back photos.
    dict(slug="reshiram-rc22-rc25", title="Reshiram RC22/RC25", title_is_text="Reshiram RC22/RC25", game="Pokémon", folder="pokemon", category="Singles", set="Legendary Treasures", usd=28, front="02.jpg", back="01.jpg", sku="PKM-S01", condition="Raw in toploader",
         en="Reshiram RC22/RC25 from Legendary Treasures, Radiant Collection. Raw, in a toploader.",
         is_text="Reshiram RC22/RC25 úr Legendary Treasures, Radiant Collection. Ómetið, í toploader."),
    dict(slug="umbreon-ex-161-131", title="Umbreon ex 161/131", title_is_text="Umbreon ex 161/131", game="Pokémon", folder="pokemon", category="Singles", set="Prismatic Evolutions", usd=1015, front="04.jpg", back="03.jpg", sku="PKM-S02", condition="Raw in toploader",
         en="Umbreon ex 161/131, Special Illustration Rare from Prismatic Evolutions. Raw, in a toploader. Market figure used for the ask is the 14 Dec 2026 raw near-mint price, about $1,015.",
         is_text="Umbreon ex 161/131, Special Illustration Rare úr Prismatic Evolutions. Ómetið, í toploader."),
    dict(slug="primal-groudon-ex-97-98", title="Primal Groudon EX 97/98", title_is_text="Primal Groudon EX 97/98", game="Pokémon", folder="pokemon", category="Singles", set="Ancient Origins", usd=70, front="05.jpg", back="06.jpg", sku="PKM-S03", condition="Raw in toploader",
         en="Primal Groudon EX 97/98, Ancient Origins secret rare with the gold Japanese-letter full art. Raw, in a toploader.",
         is_text="Primal Groudon EX 97/98, secret rare úr Ancient Origins. Ómetið, í toploader."),
    dict(slug="m-rayquaza-ex-98-98", title="M Rayquaza EX 98/98", title_is_text="M Rayquaza EX 98/98", game="Pokémon", folder="pokemon", category="Singles", set="Ancient Origins", usd=150, front="09.jpg", back="07.jpg", sku="PKM-S04", condition="Raw in toploader",
         en="M Rayquaza EX 98/98, Ancient Origins secret rare, gold full art. Raw, in a toploader.",
         is_text="M Rayquaza EX 98/98, secret rare úr Ancient Origins. Ómetið, í toploader."),
    dict(slug="mew-ex-rc24-rc25", title="Mew EX RC24/RC25", title_is_text="Mew EX RC24/RC25", game="Pokémon", folder="pokemon", category="Singles", set="Legendary Treasures", usd=55, front="10.jpg", back="08.jpg", sku="PKM-S05", condition="Raw in toploader",
         en="Mew EX RC24/RC25 from Legendary Treasures, Radiant Collection. Raw, in a toploader.",
         is_text="Mew EX RC24/RC25 úr Legendary Treasures, Radiant Collection. Ómetið, í toploader."),
    dict(slug="blastoise-137-135", title="Blastoise 137/135", title_is_text="Blastoise 137/135", game="Pokémon", folder="pokemon", category="Singles", set="Plasma Storm", usd=65, front="11.jpg", back="13.jpg", sku="PKM-S06", condition="Raw in toploader",
         en="Blastoise 137/135, Plasma Storm secret rare. Raw, in a toploader.",
         is_text="Blastoise 137/135, secret rare úr Plasma Storm. Ómetið, í toploader."),
    dict(slug="m-mewtwo-ex-159-162", title="M Mewtwo EX 159/162", title_is_text="M Mewtwo EX 159/162", game="Pokémon", folder="pokemon", category="Singles", set="BREAKthrough", usd=40, front="12.jpg", back="15.jpg", sku="PKM-S07", condition="Raw in toploader",
         en="M Mewtwo EX 159/162, BREAKthrough full-art secret rare. Raw, in a toploader.",
         is_text="M Mewtwo EX 159/162, full-art secret rare úr BREAKthrough. Ómetið, í toploader."),
    dict(slug="m-rayquaza-ex-105-108", title="M Rayquaza EX 105/108", title_is_text="M Rayquaza EX 105/108", game="Pokémon", folder="pokemon", category="Singles", set="Roaring Skies", usd=280, front="14.jpg", back="16.jpg", sku="PKM-S08", condition="Raw in toploader",
         en="M Rayquaza EX 105/108, Roaring Skies full art. Raw, in a toploader. Ask follows recent raw near-mint sales around $265–$293.",
         is_text="M Rayquaza EX 105/108, full art úr Roaring Skies. Ómetið, í toploader."),
    dict(slug="mewtwo-ex-103-108", title="Mewtwo EX 103/108", title_is_text="Mewtwo EX 103/108", game="Pokémon", folder="pokemon", category="Singles", set="Evolutions", usd=22, front="18.jpg", back="17.jpg", sku="PKM-S09", condition="Raw in toploader",
         en="Mewtwo EX 103/108, Evolutions full art. Raw, in a toploader.",
         is_text="Mewtwo EX 103/108, full art úr Evolutions. Ómetið, í toploader."),
    dict(slug="mewtwo-ex-163-162", title="Mewtwo EX 163/162", title_is_text="Mewtwo EX 163/162", game="Pokémon", folder="pokemon", category="Singles", set="BREAKthrough", usd=35, front="19.jpg", back="20.jpg", sku="PKM-S10", condition="Raw in toploader",
         en="Mewtwo EX 163/162, BREAKthrough secret rare. Raw, in a toploader.",
         is_text="Mewtwo EX 163/162, secret rare úr BREAKthrough. Ómetið, í toploader."),
    # One Piece
    dict(slug="trafalgar-law-op07-047", title="Trafalgar Law OP07-047", title_is_text="Trafalgar Law OP07-047", game="One Piece", folder="one-piece", category="Singles", set="500 Years in the Future", usd=25, front="01.jpg", back="02.jpg", sku="OP-S01", condition="Raw in toploader",
         en="Trafalgar Law OP07-047, leader. Raw, in a toploader.",
         is_text="Trafalgar Law OP07-047, leiðtogi. Ómetið, í toploader."),
    dict(slug="sanji-op13-027", title="Sanji OP13-027 (SEC)", title_is_text="Sanji OP13-027 (SEC)", game="One Piece", folder="one-piece", category="Singles", set="Carrying On His Will", usd=40, front="04.jpg", back="03.jpg", sku="OP-S02", condition="Raw in toploader",
         en="Sanji OP13-027, secret rare. Raw, in a toploader.",
         is_text="Sanji OP13-027, secret rare. Ómetið, í toploader."),
    dict(slug="silvers-rayleigh-op08-118", title="Silvers Rayleigh OP08-118 (SEC)", title_is_text="Silvers Rayleigh OP08-118 (SEC)", game="One Piece", folder="one-piece", category="Singles", set="Two Legends", usd=55, front="05.jpg", back="09.jpg", sku="OP-S03", condition="Raw in toploader",
         en="Silvers Rayleigh OP08-118, secret rare. Raw, in a toploader.",
         is_text="Silvers Rayleigh OP08-118, secret rare. Ómetið, í toploader."),
    dict(slug="nami-eb03-053", title="Nami EB03-053 (SR)", title_is_text="Nami EB03-053 (SR)", game="One Piece", folder="one-piece", category="Singles", set="One Piece Heroines Edition", usd=18, front="06.jpg", back="10.jpg", sku="OP-S04", condition="Raw in toploader",
         en="Nami EB03-053, super rare. Raw, in a toploader.",
         is_text="Nami EB03-053, super rare. Ómetið, í toploader."),
    dict(slug="marshall-d-teach-p-100", title="Marshall.D.Teach P-100", title_is_text="Marshall.D.Teach P-100", game="One Piece", folder="one-piece", category="Singles", set="Promotion", usd=20, front="07.jpg", back="11.jpg", sku="OP-S05", condition="Raw in toploader",
         en="Marshall.D.Teach P-100, promo. Raw, in a toploader.",
         is_text="Marshall.D.Teach P-100, promo. Ómetið, í toploader."),
    dict(slug="st-ethanbaron-v-nusjuro-op13-080", title="St. Ethanbaron V. Nusjuro OP13-080 (SR)", title_is_text="St. Ethanbaron V. Nusjuro OP13-080 (SR)", game="One Piece", folder="one-piece", category="Singles", set="Carrying On His Will", usd=10, front="08.jpg", back="12.jpg", sku="OP-S06", condition="Raw in toploader",
         en="St. Ethanbaron V. Nusjuro OP13-080, super rare. Raw, in a toploader.",
         is_text="St. Ethanbaron V. Nusjuro OP13-080, super rare. Ómetið, í toploader."),
    dict(slug="st-topman-warcury-op13-089", title="St. Topman Warcury OP13-089 (SR)", title_is_text="St. Topman Warcury OP13-089 (SR)", game="One Piece", folder="one-piece", category="Singles", set="Carrying On His Will", usd=10, front="14.jpg", back="13.jpg", sku="OP-S07", condition="Raw in toploader",
         en="St. Topman Warcury OP13-089, super rare. Raw, in a toploader.",
         is_text="St. Topman Warcury OP13-089, super rare. Ómetið, í toploader."),
    dict(slug="trafalgar-law-prb02-002", title="Trafalgar Law PRB02-002 (SEC)", title_is_text="Trafalgar Law PRB02-002 (SEC)", game="One Piece", folder="one-piece", category="Singles", set="Premium Booster -The Best-", usd=60, front="15.jpg", back="16.jpg", sku="OP-S08", condition="Raw in toploader",
         en="Trafalgar Law PRB02-002, secret rare from Premium Booster -The Best-. Raw, in a toploader.",
         is_text="Trafalgar Law PRB02-002, secret rare úr Premium Booster -The Best-. Ómetið, í toploader."),
    dict(slug="st-marcus-mars-op13-091", title="St. Marcus Mars OP13-091 (SR)", title_is_text="St. Marcus Mars OP13-091 (SR)", game="One Piece", folder="one-piece", category="Singles", set="Carrying On His Will", usd=10, front="18.jpg", back="17.jpg", sku="OP-S09", condition="Raw in toploader",
         en="St. Marcus Mars OP13-091, super rare. Raw, in a toploader.",
         is_text="St. Marcus Mars OP13-091, super rare. Ómetið, í toploader."),
    dict(slug="monkey-d-luffy-eb04-061", title="Monkey.D.Luffy EB04-061 (SEC)", title_is_text="Monkey.D.Luffy EB04-061 (SEC)", game="One Piece", folder="one-piece", category="Singles", set="One Piece Egghead Crisis", usd=85, front="20.jpg", back="19.jpg", sku="OP-S10", condition="Raw in toploader",
         en="Monkey.D.Luffy EB04-061, secret rare. Raw, in a toploader.",
         is_text="Monkey.D.Luffy EB04-061, secret rare. Ómetið, í toploader."),
    # Basketball — every card is raw in a toploader. No slab grade is visible.
    dict(slug="shai-gilgeous-alexander-topps-chrome-national-12-25", title="Shai Gilgeous-Alexander Topps Chrome National Orange 12/25", title_is_text="Shai Gilgeous-Alexander Topps Chrome National Orange 12/25", game="Basketball", folder="basketball", category="Singles", set="2025-26 Topps Chrome", usd=160, front="02.jpg", back="01.jpg", sku="BB-S01", condition="Raw in toploader",
         en="Shai Gilgeous-Alexander, 2025-26 Topps Chrome National Orange, serial numbered 12/25. Raw, in a toploader.",
         is_text="Shai Gilgeous-Alexander, 2025-26 Topps Chrome National Orange, númeruð 12/25. Ómetið, í toploader."),
    dict(slug="lance-stephenson-momentum-autograph-96", title="Lance Stephenson 2012-13 Momentum Autograph #96", title_is_text="Lance Stephenson 2012-13 Momentum Autograph #96", game="Basketball", folder="basketball", category="Singles", set="2012-13 Panini Momentum", usd=35, front="04.jpg", back="03.jpg", sku="BB-S02", condition="Raw in toploader",
         en="Lance Stephenson 2012-13 Panini Momentum Monumental Marks autograph, card 96. Raw, in a toploader.",
         is_text="Lance Stephenson 2012-13 Panini Momentum Monumental Marks áritun, spil 96. Ómetið, í toploader."),
    dict(slug="jamal-murray-bowman-chrome-university-auto-28-50", title="Jamal Murray Bowman Chrome University Auto 28/50", title_is_text="Jamal Murray Bowman Chrome University Auto 28/50", game="Basketball", folder="basketball", category="Singles", set="2025-26 Bowman Chrome University", usd=175, front="06.jpg", back="05.jpg", sku="BB-S03", condition="Raw in toploader",
         en="Jamal Murray 2025-26 Bowman Chrome University prospect autograph, numbered 28/50. Raw, in a toploader.",
         is_text="Jamal Murray 2025-26 Bowman Chrome University áritun, númeruð 28/50. Ómetið, í toploader."),
    dict(slug="darryn-peterson-bowman-chrome-mega-prospects-mp-2", title="Darryn Peterson Bowman Chrome Mega Prospects MP-2", title_is_text="Darryn Peterson Bowman Chrome Mega Prospects MP-2", game="Basketball", folder="basketball", category="Singles", set="Bowman University Chrome", usd=45, front="07.jpg", back="08.jpg", sku="BB-S04", condition="Raw in toploader",
         en="Darryn Peterson, Bowman University Chrome Mega Prospects MP-2. Raw, in a toploader.",
         is_text="Darryn Peterson, Bowman University Chrome Mega Prospects MP-2. Ómetið, í toploader."),
    dict(slug="lamelo-ball-optic-rated-rookie-153", title="LaMelo Ball Optic Rated Rookie #153", title_is_text="LaMelo Ball Optic Rated Rookie #153", game="Basketball", folder="basketball", category="Singles", set="2020-21 Donruss Optic", usd=60, front="14.jpg", back="09.jpg", sku="BB-S05", condition="Raw in toploader",
         en="LaMelo Ball 2020-21 Donruss Optic Rated Rookie #153, holo. Raw, in a toploader.",
         is_text="LaMelo Ball 2020-21 Donruss Optic Rated Rookie #153, holo. Ómetið, í toploader."),
    dict(slug="shaquille-oneal-skybox-usa-pt12", title="Shaquille O'Neal 1994 SkyBox USA Portrait PT12", title_is_text="Shaquille O'Neal 1994 SkyBox USA Portrait PT12", game="Basketball", folder="basketball", category="Singles", set="1994 SkyBox USA Basketball", usd=15, front="11.jpg", back="10.jpg", sku="BB-S06", condition="Raw in toploader",
         en="Shaquille O'Neal 1994 SkyBox USA Basketball Portrait PT12. Raw, in a toploader.",
         is_text="Shaquille O'Neal 1994 SkyBox USA Basketball Portrait PT12. Ómetið, í toploader."),
    dict(slug="victor-wembanyama-top-class-179", title="Victor Wembanyama Panini Top Class #179", title_is_text="Victor Wembanyama Panini Top Class #179", game="Basketball", folder="basketball", category="Singles", set="2024 Panini Top Class", usd=30, front="15.jpg", back="12.jpg", sku="BB-S07", condition="Raw in toploader",
         en="Victor Wembanyama Panini Top Class 2024 #179, Max Power. Raw, in a toploader.",
         is_text="Victor Wembanyama Panini Top Class 2024 #179, Max Power. Ómetið, í toploader."),
    dict(slug="michael-jordan-space-jam-30th-10", title="Michael Jordan Space Jam 30th Upper Deck #10", title_is_text="Michael Jordan Space Jam 30th Upper Deck #10", game="Basketball", folder="basketball", category="Singles", set="Upper Deck Space Jam 30th", usd=15, front="20.jpg", back="13.jpg", sku="BB-S08", condition="Raw in toploader",
         en="Michael Jordan, Space Jam 30th Anniversary Upper Deck #10. Raw, in a toploader.",
         is_text="Michael Jordan, Space Jam 30th Anniversary Upper Deck #10. Ómetið, í toploader."),
    dict(slug="kevin-durant-threads-172", title="Kevin Durant 2018-19 Threads #172", title_is_text="Kevin Durant 2018-19 Threads #172", game="Basketball", folder="basketball", category="Singles", set="2018-19 Panini Threads", usd=10, front="18.jpg", back="16.jpg", sku="BB-S09", condition="Raw in toploader",
         en="Kevin Durant 2018-19 Panini Threads #172. Raw, in a toploader.",
         is_text="Kevin Durant 2018-19 Panini Threads #172. Ómetið, í toploader."),
    dict(slug="kobe-bryant-prizm-15", title="Kobe Bryant 2018-19 Prizm #15", title_is_text="Kobe Bryant 2018-19 Prizm #15", game="Basketball", folder="basketball", category="Singles", set="2018-19 Panini Prizm", usd=35, front="19.jpg", back="17.jpg", sku="BB-S10", condition="Raw in toploader",
         en="Kobe Bryant 2018-19 Panini Prizm #15. Raw, in a toploader.",
         is_text="Kobe Bryant 2018-19 Panini Prizm #15. Ómetið, í toploader."),
]


# Sealed lines transcribed from inventory-source/sealed-portfolio-screens/01-16.jpg.
# Two pack tops at the bottom of screen 07 (151 and Crown Zenith) are cut off by the nav bar, so price and quantity are not readable and they are omitted.
SEALED = [
    ("151-mini-tin-display-case", "151 Mini Tin Display Case", "151 Mini Tin sýningarkassi", "Displays", "SV: 151", 2398.90, 1, "PKM-B01", "151 Mini Tin Display Case", ["151", "mini tin", "display", "case"], ["booster box"]),
    ("romance-dawn-booster-box-white-bottom", "Romance Dawn Booster Box (White Bottom)", "Romance Dawn booster box (hvítur botn)", "Booster Boxes", "Romance Dawn", 989.31, 1, "OP-B01", "Romance Dawn Booster Box Wave 2 White", ["romance dawn", "booster box", "white"], ["case"]),
    ("crown-zenith-pokemon-center-etb-plus", "Crown Zenith Pokémon Center Elite Trainer Box Plus", "Crown Zenith Pokémon Center Elite Trainer Box Plus", "ETBs", "Crown Zenith", 544.77, 1, "PKM-B02", "Crown Zenith Pokemon Center Elite Trainer Box Plus", ["crown zenith", "elite trainer", "plus"], ["case"]),
    ("pokemon-tcg-classic", "Pokémon Trading Card Game Classic", "Pokémon Trading Card Game Classic", "Collection Boxes", "Trading Card Game Classic", 537.74, 2, "PKM-B03", "Pokemon Trading Card Game Classic", ["trading card game classic"], ["case", "blastoise", "venusaur", "charizard"]),
    ("paldean-fates-pokemon-center-etb", "Paldean Fates Pokémon Center Elite Trainer Box", "Paldean Fates Pokémon Center Elite Trainer Box", "ETBs", "Paldean Fates", 534.04, 1, "PKM-B04", "Paldean Fates Pokemon Center Elite Trainer Box", ["paldean fates", "pokemon center", "elite trainer"], ["case"]),
    ("destined-rivals-booster-box", "Destined Rivals Booster Box", "Destined Rivals booster box", "Booster Boxes", "Destined Rivals", 373.65, 3, "PKM-B05", "Destined Rivals Booster Box", ["destined rivals", "booster box"], ["case"]),
    ("destined-rivals-pokemon-center-etb", "Destined Rivals Pokémon Center Elite Trainer Box", "Destined Rivals Pokémon Center Elite Trainer Box", "ETBs", "Destined Rivals", 366.80, 1, "PKM-B06", "Destined Rivals Pokemon Center Elite Trainer Box", ["destined rivals", "pokemon center", "elite trainer"], ["case"]),
    ("phantasmal-flames-booster-box", "Phantasmal Flames Booster Box", "Phantasmal Flames booster box", "Booster Boxes", "Phantasmal Flames", 365.12, 3, "PKM-B07", "Phantasmal Flames Booster Box", ["phantasmal flames", "booster box"], ["case"]),
    ("lost-origin-pokemon-center-etb", "Lost Origin Pokémon Center Elite Trainer Box", "Lost Origin Pokémon Center Elite Trainer Box", "ETBs", "Lost Origin", 361.28, 1, "PKM-B08", "Lost Origin Pokemon Center Elite Trainer Box", ["lost origin", "pokemon center", "elite trainer"], ["case"]),
    ("kanto-power-mini-tin-display", "Kanto Power Mini Tin Display", "Kanto Power Mini Tin sýning", "Displays", "Miscellaneous", 330.60, 3, "PKM-B09", "Kanto Power Mini Tin Display", ["kanto power", "mini tin", "display"], ["case"]),
    ("blooming-waters-premium-collection", "Blooming Waters Premium Collection", "Blooming Waters Premium Collection", "Collection Boxes", "SV: 151", 315.65, 1, "PKM-B10", "Blooming Waters Premium Collection", ["blooming waters", "premium"], ["case"]),
    ("scarlet-violet-pokemon-center-etb-miraidon", "Scarlet & Violet Pokémon Center Elite Trainer Box — Miraidon", "Scarlet & Violet Pokémon Center Elite Trainer Box — Miraidon", "ETBs", "Scarlet & Violet", 315.43, 1, "PKM-B11", "Scarlet & Violet Pokemon Center Elite Trainer Box Miraidon", ["scarlet", "pokemon center", "miraidon"], ["case"]),
    ("surging-sparks-booster-box", "Surging Sparks Booster Box", "Surging Sparks booster box", "Booster Boxes", "Surging Sparks", 307.48, 1, "PKM-B12", "Surging Sparks Booster Box", ["surging sparks", "booster box"], ["case"]),
    ("scarlet-violet-pokemon-center-etb-koraidon", "Scarlet & Violet Pokémon Center Elite Trainer Box — Koraidon", "Scarlet & Violet Pokémon Center Elite Trainer Box — Koraidon", "ETBs", "Scarlet & Violet", 284.08, 1, "PKM-B13", "Scarlet & Violet Pokemon Center Elite Trainer Box Koraidon", ["scarlet", "pokemon center", "koraidon"], ["case"]),
    ("battle-styles-booster-box", "Battle Styles Booster Box", "Battle Styles booster box", "Booster Boxes", "Battle Styles", 272.71, 1, "PKM-B14", "Battle Styles Booster Box", ["battle styles", "booster box"], ["case"]),
    ("prismatic-evolutions-super-premium-collection", "Prismatic Evolutions Super-Premium Collection", "Prismatic Evolutions Super-Premium Collection", "Collection Boxes", "Prismatic Evolutions", 237.71, 21, "PKM-B15", "Prismatic Evolutions Super Premium Collection", ["prismatic evolutions", "super"], ["case"]),
    ("phantasmal-flames-pokemon-center-etb", "Phantasmal Flames Pokémon Center Elite Trainer Box", "Phantasmal Flames Pokémon Center Elite Trainer Box", "ETBs", "Phantasmal Flames", 236.33, 1, "PKM-B16", "Phantasmal Flames Pokemon Center Elite Trainer Box", ["phantasmal flames", "pokemon center", "elite trainer"], ["case"]),
    ("surging-sparks-pokemon-center-etb", "Surging Sparks Pokémon Center Elite Trainer Box", "Surging Sparks Pokémon Center Elite Trainer Box", "ETBs", "Surging Sparks", 229.27, 1, "PKM-B17", "Surging Sparks Pokemon Center Elite Trainer Box", ["surging sparks", "pokemon center", "elite trainer"], ["case"]),
    ("mega-charizard-x-ex-ultra-premium-collection", "Mega Charizard X ex Ultra-Premium Collection", "Mega Charizard X ex Ultra-Premium Collection", "Collection Boxes", "Mega Evolution", 224.09, 3, "PKM-B18", "Mega Charizard X ex Ultra Premium Collection", ["charizard", "ultra"], ["case"]),
    ("temporal-forces-pokemon-center-etb-walking-wake", "Temporal Forces Pokémon Center Elite Trainer Box — Walking Wake", "Temporal Forces Pokémon Center Elite Trainer Box — Walking Wake", "ETBs", "Temporal Forces", 215.84, 1, "PKM-B19", "Temporal Forces Pokemon Center Elite Trainer Box Walking Wake", ["temporal forces", "pokemon center", "walking wake"], ["case"]),
    ("journey-together-booster-box", "Journey Together Booster Box", "Journey Together booster box", "Booster Boxes", "Journey Together", 207.12, 2, "PKM-B20", "Journey Together Booster Box", ["journey together", "booster box"], ["case"]),
    ("temporal-forces-pokemon-center-etb-iron-leaves", "Temporal Forces Pokémon Center Elite Trainer Box — Iron Leaves", "Temporal Forces Pokémon Center Elite Trainer Box — Iron Leaves", "ETBs", "Temporal Forces", 199.65, 1, "PKM-B21", "Temporal Forces Pokemon Center Elite Trainer Box Iron Leaves", ["temporal forces", "pokemon center", "iron leaves"], ["case"]),
    ("paradox-rift-pokemon-center-etb-roaring-moon", "Paradox Rift Pokémon Center Elite Trainer Box — Roaring Moon", "Paradox Rift Pokémon Center Elite Trainer Box — Roaring Moon", "ETBs", "Paradox Rift", 198.76, 1, "PKM-B22", "Paradox Rift Pokemon Center Elite Trainer Box Roaring Moon", ["paradox rift", "pokemon center", "roaring moon"], ["case"]),
    ("paradox-rift-pokemon-center-etb-iron-valiant", "Paradox Rift Pokémon Center Elite Trainer Box — Iron Valiant", "Paradox Rift Pokémon Center Elite Trainer Box — Iron Valiant", "ETBs", "Paradox Rift", 181.92, 1, "PKM-B23", "Paradox Rift Pokemon Center Elite Trainer Box Iron Valiant", ["paradox rift", "pokemon center", "iron valiant"], ["case"]),
    ("151-booster-bundle", "151 Booster Bundle", "151 booster búnt", "Booster Bundles", "SV: 151", 174.70, 1, "PKM-B24", "151 Booster Bundle", ["151", "booster bundle"], ["case"]),
    ("perfect-order-booster-box", "Perfect Order Booster Box", "Perfect Order booster box", "Booster Boxes", "Perfect Order", 173.58, 6, "PKM-B25", "Perfect Order Booster Box", ["perfect order", "booster box"], ["case"]),
    ("journey-together-pokemon-center-etb", "Journey Together Pokémon Center Elite Trainer Box", "Journey Together Pokémon Center Elite Trainer Box", "ETBs", "Journey Together", 172.70, 1, "PKM-B26", "Journey Together Pokemon Center Elite Trainer Box", ["journey together", "pokemon center", "elite trainer"], ["case"]),
    ("chaos-rising-booster-box", "Chaos Rising Booster Box", "Chaos Rising booster box", "Booster Boxes", "Chaos Rising", 172.52, 5, "PKM-B27", "Chaos Rising Booster Box", ["chaos rising", "booster box"], ["case"]),
    ("delta-reign-booster-box", "Delta Reign Booster Box", "Delta Reign booster box", "Booster Boxes", "Delta Reign", 169.40, 6, "PKM-B28", "Delta Reign Booster Box", ["delta reign", "booster box"], ["case"]),
    ("paldean-fates-booster-bundle", "Paldean Fates Booster Bundle", "Paldean Fates booster búnt", "Booster Bundles", "Paldean Fates", 162.77, 2, "PKM-B29", "Paldean Fates Booster Bundle", ["paldean fates", "booster bundle"], ["case"]),
    ("paradox-rift-etb-roaring-moon", "Paradox Rift Elite Trainer Box — Roaring Moon", "Paradox Rift Elite Trainer Box — Roaring Moon", "ETBs", "Paradox Rift", 140.29, 1, "PKM-B30", "Paradox Rift Elite Trainer Box Roaring Moon", ["paradox rift", "elite trainer", "roaring moon"], ["pokemon center", "case"]),
    ("shrouded-fable-pokemon-center-etb", "Shrouded Fable Pokémon Center Elite Trainer Box", "Shrouded Fable Pokémon Center Elite Trainer Box", "ETBs", "Shrouded Fable", 139.76, 1, "PKM-B31", "Shrouded Fable Pokemon Center Elite Trainer Box", ["shrouded fable", "pokemon center", "elite trainer"], ["case"]),
    ("journey-together-etb", "Journey Together Elite Trainer Box", "Journey Together Elite Trainer Box", "ETBs", "Journey Together", 139.01, 1, "PKM-B32", "Journey Together Elite Trainer Box", ["journey together", "elite trainer"], ["pokemon center", "case"]),
    ("ascended-heroes-etb", "Ascended Heroes Elite Trainer Box", "Ascended Heroes Elite Trainer Box", "ETBs", "Ascended Heroes", 133.28, 5, "PKM-B33", "Ascended Heroes Elite Trainer Box", ["ascended heroes", "elite trainer"], ["pokemon center", "case"]),
    ("surging-sparks-etb", "Surging Sparks Elite Trainer Box", "Surging Sparks Elite Trainer Box", "ETBs", "Surging Sparks", 129.99, 1, "PKM-B34", "Surging Sparks Elite Trainer Box", ["surging sparks", "elite trainer"], ["pokemon center", "case"]),
    ("temporal-forces-etb-iron-leaves", "Temporal Forces Elite Trainer Box — Iron Leaves", "Temporal Forces Elite Trainer Box — Iron Leaves", "ETBs", "Temporal Forces", 127.90, 1, "PKM-B35", "Temporal Forces Elite Trainer Box Iron Leaves", ["temporal forces", "elite trainer", "iron leaves"], ["pokemon center", "case"]),
    ("premium-poster-collection-mega-lucario", "Premium Poster Collection: Mega Lucario", "Premium Poster Collection: Mega Lucario", "Collection Boxes", "Ascended Heroes", 120.51, 1, "PKM-B36", "Premium Poster Collection Mega Lucario", ["poster", "lucario"], ["case"]),
    ("hiroshima-pokemon-center-box", "Hiroshima Box (Pokémon Center) (JP)", "Hiroshima Box (Pokémon Center) (JP)", "Collection Boxes", "Pokémon Center Japan", 120.02, 1, "PKM-B37", "Hiroshima Box Pokemon Center Japan", ["hiroshima"], ["case"]),
    ("30th-celebration-etb", "30th Celebration Elite Trainer Box", "30th Celebration Elite Trainer Box", "ETBs", "30th Celebration", 118.64, 8, "PKM-B38", "30th Celebration Elite Trainer Box", ["30th", "elite trainer"], ["pokemon center", "case"]),
    ("chaos-rising-pokemon-center-etb", "Chaos Rising Pokémon Center Elite Trainer Box", "Chaos Rising Pokémon Center Elite Trainer Box", "ETBs", "Chaos Rising", 114.63, 8, "PKM-B39", "Chaos Rising Pokemon Center Elite Trainer Box", ["chaos rising", "pokemon center", "elite trainer"], ["case"]),
    ("pitch-black-pokemon-center-etb", "Pitch Black Pokémon Center Elite Trainer Box", "Pitch Black Pokémon Center Elite Trainer Box", "ETBs", "Pitch Black", 112.42, 11, "PKM-B40", "Pitch Black Pokemon Center Elite Trainer Box", ["pitch black", "pokemon center", "elite trainer"], ["case"]),
    ("perfect-order-pokemon-center-etb", "Perfect Order Pokémon Center Elite Trainer Box", "Perfect Order Pokémon Center Elite Trainer Box", "ETBs", "Perfect Order", 111.36, 1, "PKM-B41", "Perfect Order Pokemon Center Elite Trainer Box", ["perfect order", "pokemon center", "elite trainer"], ["case"]),
    ("marnie-premium-tournament-collection", "Marnie Premium Tournament Collection", "Marnie Premium Tournament Collection", "Collection Boxes", "Sword & Shield", 110.65, 1, "PKM-B42", "Marnie Premium Tournament Collection", ["marnie", "tournament"], ["case"]),
    ("unova-heavy-hitters-premium-collection", "Unova Heavy Hitters Premium Collection", "Unova Heavy Hitters Premium Collection", "Collection Boxes", "Black Bolt", 105.79, 7, "PKM-B43", "Unova Heavy Hitters Premium Collection", ["unova", "heavy hitters"], ["case"]),
    ("fukuoka-pokemon-center-box", "Fukuoka Box (Pokémon Center) (JP)", "Fukuoka Box (Pokémon Center) (JP)", "Collection Boxes", "Pokémon Center Japan", 105.58, 1, "PKM-B44", "Fukuoka Box Pokemon Center Japan", ["fukuoka"], ["case"]),
    ("tohoku-pokemon-center-box", "Tohoku Box (Pokémon Center) (JP)", "Tohoku Box (Pokémon Center) (JP)", "Collection Boxes", "Pokémon Center Japan", 100.77, 1, "PKM-B45", "Tohoku Box Pokemon Center Japan", ["tohoku"], ["case"]),
    ("black-bolt-booster-bundle", "Black Bolt Booster Bundle", "Black Bolt booster búnt", "Booster Bundles", "Black Bolt", 98.75, 6, "PKM-B46", "Black Bolt Booster Bundle", ["black bolt", "booster bundle"], ["case"]),
    ("white-flare-booster-bundle", "White Flare Booster Bundle", "White Flare booster búnt", "Booster Bundles", "White Flare", 88.23, 8, "PKM-B47", "White Flare Booster Bundle", ["white flare", "booster bundle"], ["case"]),
    ("prismatic-evolutions-booster-bundle", "Prismatic Evolutions Booster Bundle", "Prismatic Evolutions booster búnt", "Booster Bundles", "Prismatic Evolutions", 76.06, 15, "PKM-B48", "Prismatic Evolutions Booster Bundle", ["prismatic evolutions", "booster bundle"], ["case"]),
    ("ascended-heroes-booster-bundle", "Ascended Heroes Booster Bundle", "Ascended Heroes booster búnt", "Booster Bundles", "Ascended Heroes", 73.15, 5, "PKM-B49", "Ascended Heroes Booster Bundle", ["ascended heroes", "booster bundle"], ["case"]),
    ("surging-sparks-booster-bundle", "Surging Sparks Booster Bundle", "Surging Sparks booster búnt", "Booster Bundles", "Surging Sparks", 72.79, 10, "PKM-B50", "Surging Sparks Booster Bundle", ["surging sparks", "booster bundle"], ["case"]),
    ("destined-rivals-booster-bundle", "Destined Rivals Booster Bundle", "Destined Rivals booster búnt", "Booster Bundles", "Destined Rivals", 66.37, 23, "PKM-B51", "Destined Rivals Booster Bundle", ["destined rivals", "booster bundle"], ["case"]),
    ("mega-evolution-booster-bundle", "Mega Evolution Booster Bundle", "Mega Evolution booster búnt", "Booster Bundles", "Mega Evolution", 61.54, 14, "PKM-B52", "Mega Evolution Booster Bundle", ["mega evolution", "booster bundle"], ["case"]),
    ("journey-together-booster-bundle", "Journey Together Booster Bundle", "Journey Together booster búnt", "Booster Bundles", "Journey Together", 46.84, 9, "PKM-B53", "Journey Together Booster Bundle", ["journey together", "booster bundle"], ["case"]),
    ("ascended-heroes-mega-meganium-ex-box", "Ascended Heroes Mega Meganium ex Box", "Ascended Heroes Mega Meganium ex Box", "Collection Boxes", "Ascended Heroes", 44.37, 2, "PKM-B54", "Ascended Heroes Mega Meganium ex Box", ["meganium"], ["case", "tin"]),
    ("evolving-skies-booster-pack", "Evolving Skies Booster Pack", "Evolving Skies booster pakki", "Booster Packs", "Evolving Skies", 44.31, 5, "PKM-B55", "Evolving Skies Booster Pack", ["evolving skies", "booster pack"], ["box", "case"]),
    ("ascended-heroes-mega-feraligatr-ex-box", "Ascended Heroes Mega Feraligatr ex Box", "Ascended Heroes Mega Feraligatr ex Box", "Collection Boxes", "Ascended Heroes", 43.51, 2, "PKM-B56", "Ascended Heroes Mega Feraligatr ex Box", ["feraligatr"], ["case"]),
    ("ascended-heroes-mega-emboar-ex-box", "Ascended Heroes Mega Emboar ex Box", "Ascended Heroes Mega Emboar ex Box", "Collection Boxes", "Ascended Heroes", 43.40, 2, "PKM-B57", "Ascended Heroes Mega Emboar ex Box", ["emboar"], ["case"]),
    ("ascended-heroes-tin-mega-meganium", "Ascended Heroes Tin — Mega Meganium ex", "Ascended Heroes dós — Mega Meganium ex", "Tins", "Ascended Heroes", 39.62, 2, "PKM-B58", "Ascended Heroes Tin Mega Meganium", ["tin", "meganium"], ["case"]),
    ("perfect-order-booster-bundle", "Perfect Order Booster Bundle", "Perfect Order booster búnt", "Booster Bundles", "Perfect Order", 37.87, 5, "PKM-B59", "Perfect Order Booster Bundle", ["perfect order", "booster bundle"], ["case"]),
    ("delta-reign-booster-bundle", "Delta Reign Booster Bundle", "Delta Reign booster búnt", "Booster Bundles", "Delta Reign", 36.71, 10, "PKM-B60", "Delta Reign Booster Bundle", ["delta reign", "booster bundle"], ["case"]),
    ("enhanced-2-pack-blister-armarouge-revavroom", "Enhanced 2-Pack Blister — Armarouge & Revavroom", "Enhanced 2-Pack blister — Armarouge og Revavroom", "Blisters", "Scarlet & Violet", 32.97, 1, "PKM-B61", "Enhanced 2-Pack Blister Armarouge Revavroom", ["armarouge"], ["case"]),
    ("mega-moonlit-tin-mega-gengar", "Mega Moonlit Tin — Mega Gengar ex", "Mega Moonlit dós — Mega Gengar ex", "Tins", "Mega Evolution", 32.27, 5, "PKM-B62", "Mega Moonlit Tin Mega Gengar", ["gengar", "tin"], ["case"]),
    ("paldea-evolved-checklane-blister-arboliva", "Paldea Evolved Premium Checklane Blister — Arboliva", "Paldea Evolved Premium Checklane blister — Arboliva", "Blisters", "Paldea Evolved", 29.99, 5, "PKM-B63", "Paldea Evolved Premium Checklane Blister Arboliva", ["arboliva"], ["case"]),
]


def main() -> None:
    products = []
    print("singles")
    for card in SINGLES:
        images = export_pair(card["folder"], card["slug"], card["front"], card["back"])
        game = card["game"]
        products.append(
            item(
                slug=card["slug"],
                title=card["title"],
                title_is_text=card["title_is_text"],
                game=game,
                category=card["category"],
                set_name=card["set"],
                usd=card["usd"],
                qty=1,
                description=card["en"],
                description_is_text=card["is_text"],
                images=images,
                condition=card["condition"],
                sku=card["sku"],
            )
        )
        print(" ", card["slug"])

    # Case art for the 151 mini-tin display returned 403, so the official display photo is used.
    # The other ids correct searches that otherwise landed on sleeves or a bundle display.
    overrides = {
        "151-mini-tin-display-case": 502008,
        "paradox-rift-etb-roaring-moon": 512815,
        "temporal-forces-etb-iron-leaves": 532848,
        "paldean-fates-booster-bundle": 528771,
        "tohoku-pokemon-center-box": 650419,
    }
    misses = []
    print("sealed")
    for row in SEALED:
        slug, title, title_is, category, set_name, usd, qty, sku, query, must, avoid = row
        game = "One Piece" if sku.startswith("OP-") else "Pokémon"
        dest = PUBLIC / "sealed" / f"{slug}.webp"
        hit = None if slug in overrides else pick_product(query, must, avoid)
        if slug not in overrides:
            time.sleep(0.2)
        ok = False
        chosen = None
        if slug in overrides:
            chosen = f"{overrides[slug]} override"
            ok = download_official(overrides[slug], dest)
        elif hit:
            chosen = f"{int(hit['productId'])} {hit['productName']}"
            ok = download_official(int(hit["productId"]), dest)
        if not ok:
            placeholder(title, dest, (40, 90, 220) if game == "Pokémon" else (60, 60, 220))
            misses.append((slug, query, chosen))
            print("  PLACEHOLDER", slug, "query=", query, "hit=", chosen)
        else:
            print("  ", slug, "<-", chosen)
        images = [f"/inventory/sealed/{slug}.webp"]
        sealed_en = f"{title}. Factory sealed. {qty} in the shop."
        sealed_is = f"{title_is}. Verksmiðjuinnsiglað. {qty} í verslun."
        products.append(
            item(
                slug=slug,
                title=title,
                title_is_text=title_is,
                game=game,
                category=category,
                set_name=set_name,
                usd=usd,
                qty=qty,
                description=sealed_en,
                description_is_text=sealed_is,
                images=images,
                condition="Factory sealed",
                sku=sku,
            )
        )

    # Customer-facing descriptions should not quote the research sentence on Umbreon.
    for product in products:
        if product["slug"] == "umbreon-ex-161-131":
            product["description"] = "Umbreon ex 161/131, Special Illustration Rare from Prismatic Evolutions. Raw, in a toploader."
        if product["slug"] == "m-rayquaza-ex-105-108":
            product["description"] = "M Rayquaza EX 105/108, Roaring Skies full art. Raw, in a toploader."

    OUT.write_text(json.dumps({"items": products}, ensure_ascii=False, indent=2) + "\n")
    print(f"wrote {len(products)} products")
    print("placeholders", len(misses))
    for row in misses:
        print(" MISSING", row)


if __name__ == "__main__":
    main()
