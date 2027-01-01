# TolimooCard

French mobile-first wedding cards for couples in Guinea, by Tolimoo Group.
The current setup includes a home page, a placeholder at `/creer` and a health endpoint.

## Local setup

Use Node.js 22.23.2 and npm 10.9.8 or compatible versions.
From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No Cloudflare login or secrets are needed.
Follow **Créer ma carte** and refresh the resulting page. It should still show
**Bientôt disponible**. A GET request to `/api/health` should return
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
