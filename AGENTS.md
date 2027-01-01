# TolimooCard

TolimooCard is a Tolimoo Group product for couples in Guinea. The planned
flow lets couples choose a wedding card template, add a photo and details,
preview a watermarked card, pay by mobile money and download the HD card.
Rendering will use Canvas in the browser.

Use **TolimooCard** for display and **tolimoocard** for both the npm package
and Cloudflare Worker.

## Stack and structure

Use npm, React, Vite, strict TypeScript, Tailwind CSS via its official Vite
plugin, React Router, Cloudflare Workers via the official Cloudflare Vite
plugin, Hono, ESLint and Prettier.

Keep the project at the Git root.

- `src/` contains the React app.
- `src/components/` holds shared UI.
- `src/pages/` holds route pages.
- `src/lib/` holds browser utilities.
- `src/templates/` is reserved for future template definitions.
- `worker/` contains the Hono API.
- `public/` contains public assets only.

## Rules

- Never commit secrets. Keep local values in ignored .env or .dev.vars files.
- Never put clean HD templates in public/ or src/. Keep them private until payment.
- Write all user-facing text in French. Write code and comments in English.
- Design for 360px screens first and keep the bundle light.
- Ask before adding libraries outside the stack.
- Run npm run typecheck, npm run lint and npm run build before handoff.
- Get approval before committing, pushing or deploying.
