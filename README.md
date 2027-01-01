# TolimooCard

French mobile-first wedding cards for couples in Guinea, by Tolimoo Group.
The generator at `/creer` leads to a private order page. Review mobile money transfers at `/admin`.

## Local setup

Use Node.js 22.23.2 and npm 10.9.8 or compatible versions.
From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No Cloudflare login or secrets are needed.
Follow **Créer ma carte**, select a JPEG, PNG or WebP image, adjust the
crop and enter the wedding details. The watermarked preview is 540 × 960. Draft text and crop
settings live in local storage and photo blobs in IndexedDB. Clearing site data
removes them. Use Aide to recover an order with the code and WhatsApp number,
then choose a photo again if needed. The health check is `GET /api/health`.

Run `npm run test:orders` for an isolated Wrangler test with disposable settings,
D1 migrations and a local KV namespace. This requires `private/hd/ivoire.webp` and `private/hd/rose.webp`.
For interactive testing copy `.dev.vars.example` to ignored `.dev.vars` and fill it
with disposable settings. Build and use the same Wrangler state for all commands.

```sh
npm run build
npx wrangler d1 migrations apply DB --local
for f in private/hd/*.webp; do
  npx wrangler kv key put "${f##*/}" --binding HD --path "$f" --local || break
done
npx wrangler dev --local --log-level error
```

## Commands

- `npm run typecheck` checks the app, Vite config and Worker in strict mode.
- `npm run lint` runs ESLint.
- `npm run format` applies Prettier.
- `npm run build` checks types and builds the client and Worker into `.cloudflare/output/`.
- `npm run preview` serves the latest build locally.
- `npx cf deploy --prebuilt --dry-run` checks the deployment without publishing. Build first.
- `npm run deploy` builds and publishes to Cloudflare. Only run with explicit approval.

Cloudflare serves the React app with SPA fallback for direct navigation.
Requests under `/api/*` go to the Hono Worker first.
See [AGENTS.md](AGENTS.md) for structure and asset restrictions.

## Landing page

The Worker reads the price from `src/config.ts` and stores it on each order.
Payment destinations and the WhatsApp contact are public at checkout, sourced
from the `PAYMENT_CONFIG` Worker secret. Keep real values out of Git.

Set `VITE_SITE_URL` to the public HTTPS origin before building for release.
The Open Graph links use relative paths during local development without it.
The sharing image is `public/partage.webp`.

Welcome appears on the first visit to the root. Clear the
`tolimoocard:welcomed` local storage key to test it again. Place the optional
couple photo at `public/welcome.webp` and restart Vite or rebuild to use it.

Register supported designs in `src/templates/weddings.ts`. Each entry uses
a watermarked WebP preview at `public/<id>.webp`. Each public frame in
`public/frames/` is a flattened 540 × 960 WebP with a photo opening. Its private
2160 × 3840 counterpart goes in `private/hd/<id>.webp` and KV under `<id>.webp`.
Back up the ignored originals separately. Keep IDs stable for purchased cards.
Rendering happens in the browser. Approval grants the customer access to the
ordered frame. Once delivered, a customer can retain or reuse it.

## Production preparation

From the root with an authorized Wrangler session, create each resource once.

```sh
npx wrangler d1 create tolimoocard-orders --update-config=false
npx wrangler kv namespace create tolimoocard-hd --update-config=false
nano wrangler.json
```

Replace `REPLACE_D1_ID` and `REPLACE_KV_ID` with the IDs returned above, then run

```sh
npx wrangler d1 migrations apply DB --remote
for f in private/hd/*.webp; do
  npx wrangler kv key put "${f##*/}" --binding HD --path "$f" --remote || break
done
```

Keep production secrets out of the local development environment. Prepare them once.

```sh
umask 077
cp -n .dev.vars.example private/production.env
nano private/production.env
```

Replace both key placeholders with independent random strings of at least 32
characters from a password manager. Keep a permanent backup of ORDER_KEY.
Changing it invalidates existing links. Enter the account names and international
numbers with + in the single-line PAYMENT_CONFIG JSON. Preserve its outer quotes.
For an existing Worker, stage these secrets on a new version without deploying.

```sh
npx wrangler versions secret bulk private/production.env
```

This requires an existing Worker version. If there is no Worker yet, defer staging
until the first authorized version exists. Confirm the intended version includes
the updated code, bindings and secrets before releasing it. Normal secret updates
without `versions` can immediately change live traffic.

## Operations

Verify the latest transaction against the operator ledger and amount before
approval. Refused references stay reserved per operator.
To undo a mistaken refusal, open the order and choose **Annuler le refus et
approuver**. It keeps the same reference and adds its own audit entry. Order counts use
creation time and revenue uses approval time, both in Conakry time (UTC).
Anyone holding an approved order link can update the card text and template repeatedly. Saving replaces the current version and only the selected HD frame is served. Already downloaded copies remain usable. Payment records and the recovery number stay fixed.
Audit rows record each decision and correction with its timestamp and revision.
Never capture request bodies, admin cookies, full order URLs or WhatsApp links in logs.
Keep access logging and third-party analytics off for private routes.

## Deployment

Cloudflare builds and publishes the site from GitHub. The Worker is named
`tolimoocard` in `wrangler.json`, and the name in the dashboard must match.

1. Push the branch to publish, normally `main`, to GitHub.
2. In the Cloudflare dashboard, open **Workers & Pages**, choose **Create**, then
   import the GitHub repository.
3. Use these settings.

   | Setting           | Value                      |
   | ----------------- | -------------------------- |
   | Worker name       | `tolimoocard`              |
   | Production branch | `main`                     |
   | Build command     | `npm run build`            |
   | Deploy command    | `npx cf deploy --prebuilt` |
   | Root directory    | `/`                        |

4. Add a **build** variable `VITE_SITE_URL` with the public HTTPS address, for
   example `https://tolimoocard.<account>.workers.dev`. Social previews need it.
   The address is only known after the first deployment, so add it then and
   deploy again.
5. Save and deploy. Each later push to the production branch deploys again.
6. Check `/`, `/creer` with a refresh, and `/api/health`, which returns
   `{"status":"ok"}`.

The Node version comes from `.nvmrc`. Ordering stays disabled until the Worker secrets are configured.

Search engines are asked not to index the site while `noindex` is `true` in
`src/config.ts`. Set it to `false` and deploy to open the site to them. Keep
`robots.txt` open, because crawlers must read the page to see the tag.

To undo a release, open the Worker in the dashboard, then **Deployments**, and
roll back to an earlier version.
