# Nordic Cards & Games

A premium rebuild of the Reykjavík trading-card shop [ncards.is](https://ncards.is). English by default, Icelandic from the header toggle. The catalog is a snapshot of the public product API, not a live connection to their database.

## Run

```bash
npm install
npm test
npm run dev
```

The dev server listens on `0.0.0.0:3000`. Production:

```bash
npm run build
npm start
```

`npm start` binds `0.0.0.0` and `$PORT` (default 3000).

Copy `.env.example` to `.env.local` if you want a public site URL for metadata. No secrets are required.

## Checkout

Payment is a demo gateway. Use card `4242 4242 4242 4242`, any future `MM/YY`, any 3-digit CVC. `4000 0000 0000 0002` is declined on purpose. Do not enter a real card. Nothing is charged and the number is not stored.

Set `PAYMENT_PROVIDER=teya` plus `TEYA_MERCHANT_ID` and `TEYA_SECRET_KEY` when you are ready to replace `lib/payments/teya.ts` with the hosted Teya page. Until those keys exist, the Teya path returns a clear error instead of pretending to charge.

Dropp points in checkout are a curated Reykjavík-area list (`lib/dropp.ts`) so the map and the 1.250 kr. rate work without merchant API keys. Swap that array for the Dropp locations API when the shop connects it. Shop pickup at Ármúli 29 stays free.

Orders, the cart, notify-me, newsletter and seat requests stay on the device. There is no customer database in this build.

## Catalog

`data/products.snapshot.json` is the public payload from `https://ncards.is/api/products`, saved 11 December 2026 (112 products). Prices are ISK and render as `1.250 kr.`. Product photos stay on the existing Vercel Blob host and are optimized with `next/image`.

Stock labels (`Instock`, `In stocks`, `Ingame`, `One available`, `Low stock`) collapse to `in_stock`, `low_stock`, `preorder` or `out_of_stock`. Digimon and Magic: The Gathering have no products, so those worlds say coming soon and offer a notify-me form instead of an empty grid. The release ticker marks a set “Next release” only when its date is still in the future.

## Deploy

The app is Next.js App Router and deploys to Vercel or Render as a web service.

- **Vercel:** import the repo, framework preset Next.js, no extra install step.
- **Render:** `render.yaml` is a Node web service on the free plan in Frankfurt. Build `npm install && npm run build`, start `npm start`. `NODE_VERSION` is `22.24.0`. The start script binds `0.0.0.0:$PORT`.

Set `NEXT_PUBLIC_SITE_URL` to the public origin so the sitemap and Open Graph URLs match the deploy.
