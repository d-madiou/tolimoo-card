# TolimooCard

French mobile-first wedding cards for couples in Guinea, by Tolimoo Group.
The current setup includes a home page, a local card generator at `/creer` and a health endpoint.

## Local setup

Use Node.js 22.23.2 and npm 10.9.8 or compatible versions.
From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No Cloudflare login or secrets are needed.
Follow **Créer ma carte**, select a JPEG, PNG or WebP image, adjust the
crop and enter the wedding details. The Ivoire preview is a watermarked
540 × 720 canvas. Photo and form state stay in memory while moving between
steps. Reloading the page clears the draft. A GET request to `/api/health` should return
`{"status":"ok"}`.

## Commands

- `npm run typecheck` checks the app, Vite config and Worker in strict mode.
- `npm run lint` runs ESLint.
- `npm run format` applies Prettier.
- `npm run build` checks types and builds the client and Worker into `.cloudflare/output/`.
- `npm run preview` serves the latest build locally.
- `npm run deploy` builds and publishes to Cloudflare. Only run with explicit approval.

Cloudflare serves the React app with SPA fallback for direct navigation.
Requests under `/api/*` go to the Hono Worker first.
See [AGENTS.md](AGENTS.md) for structure and asset restrictions.

## Landing page

Set the price and WhatsApp number in `src/config.ts`. Both contact links stay
hidden until the number is set. Include the country code and use digits only.

Set `VITE_SITE_URL` to the public HTTPS origin before building for release.
The Open Graph links use relative paths during local development without it.
The sharing image is `public/partage.webp`.

Welcome appears on the first visit to the root. Clear the
`tolimoocard:welcomed` local storage key to test it again. Place the optional
couple photo at `public/welcome.webp` and restart Vite or rebuild to use it.

Register supported designs in `src/templates/weddings.ts`. Each entry uses
a watermarked WebP preview at `public/<id>.webp`. Every card is
3:4, drawn in units of 1080 × 1440. The generator selects
the matching template from the `modele` query parameter.
