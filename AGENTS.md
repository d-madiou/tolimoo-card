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

## Interface design system

Use Tailwind theme tokens from `src/index.css` throughout the app. Never
hardcode hex values or font names in components. Wedding card templates
have independent palettes and fonts.

| Color token  | Value   |
| ------------ | ------- |
| primary      | #1F06AC |
| primary-dark | #170480 |
| accent       | #FF6800 |
| ink          | #14102B |
| muted        | #6B6780 |
| background   | #FFF9F4 |
| surface      | #FFFFFF |
| primary-soft | #EFEDFB |
| success      | #15803D |
| error        | #C81E1E |

- Use primary for the browser theme color and main button backgrounds.
  Use surface for white button text and primary-dark on hover and press.
- Reserve accent for badges, highlights and small details. Never use it
  for main buttons. Use ink on accent, never white.
- Use ink for body text, muted for secondary text, background for pages
  and surface for cards and form fields.
- Keep focus outlines clearly visible in primary.

### Typography

Use `font-sans` with variable Geist, then Inter, system-ui and sans-serif.
Self-host only the Latin subset needed for French via
`@fontsource-variable/geist` with `font-display: swap`. Never load Google Fonts
from a CDN. Preserve support for é, è, ê, à, ç and œ.

| Utility      | Mobile | From 768px | Line height | Weight | Letter spacing |
| ------------ | ------ | ---------- | ----------- | ------ | -------------- |
| text-hero    | 36px   | 56px       | 1.1         | 700    | -0.03em        |
| text-page    | 28px   | 36px       | 1.2         | 600    | -0.02em        |
| text-section | 20px   | 20px       | 1.3         | 600    | -0.01em        |
| text-body    | 16px   | 16px       | 1.5         | 400    | normal         |
| text-button  | 16px   | 16px       | 1.2         | 600    | normal         |
| text-small   | 14px   | 14px       | 1.4         | 400    | normal         |

- Keep form fields at least 16px to avoid iPhone zoom on focus.
- Keep all text at least 14px. Never use all-caps titles.
- Use the `price` utility for tabular numbers. Format prices as
  `5 000 GNF` with non-breaking spaces (U+00A0) between groups and before GNF.
