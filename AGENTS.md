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
- `src/templates/` is for typed template definitions.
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
| background   | #FFFFFF |
| surface      | #FFFFFF |
| primary-soft | #EFEDFB |
| success      | #15803D |
| error        | #C81E1E |

- Use primary for the browser theme and large confident areas. Use primary buttons on white with surface text and primary-dark on press. Reverse to a white button with primary text on blue.
- Reserve accent for badges, highlights and small details. Never use it
  for main buttons. Use ink on accent, never white.
- Use ink for body text, muted for secondary text, background for pages
  and surface for cards and form fields.
- Use visible primary focus outlines on white and white outlines on blue.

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

## Creative direction

- Give the real wedding invitation the most attention. Design for the experience of receiving a beautiful invitation in Conakry in 2027. Celebrate with restraint. Make the work recognizably TolimooCard even without the logo.
- Build one memorable opening moment around the card. Keep the rest quiet. Remove competing elements. Use the supplied logo variants without stretching or redrawing them.
- Use pure white throughout the interface. Use primary blue boldly. Keep orange rare, at most twice per screen including the logo. No gradients, glows, blobs or glass effects.
- Use Geist alone for the interface, with the configured fallbacks only when needed. Use size and weight for hierarchy. Headlines can use larger responsive display sizes. Keep them tight and short, with intentional breaks at 360px and no orphan words. Use sentence case. Never highlight one word or add a small label above a heading. Default to left alignment and justify any centering.
- Space on a 4px scale. Put more space between groups than within them. Vary section composition and rhythm. Prefer alignment and space over boxes. Never use grids of identical rounded icon cards. Vary radii by role and size. Reserve shadows for physically lifted objects like invitations.
- Design for one thumb at 360px with edge-to-edge visuals, instant pressed states, safe areas and one reachable primary action per screen. Compose desktop separately. Only offer carousels for meaningful choices, with native scroll snap, a visible next item and no autoplay. Show a single template on its own.
- Use a single Lucide family and stroke, aligned with the text. Use an icon only when clearer than words. No decorative icons, icon tiles, stock mockups, generic illustrations or emoji icons. Show sharp, large, real rendered cards with fictional names and permitted photos.
- Allow one coordinated entrance on load. After that, animate only in response to interaction. Respect reduced motion.
- Write short, natural French using « vous ». Describe exactly what happens, keep action names consistent and avoid promotional filler, invented numbers and fake reviews.
- Keep normal text contrast at least 4.5:1, targets at least 44px and keyboard focus visible. Prevent horizontal page overflow. Test low-cost Android constraints and slow networks. Keep compressed first-screen resources below 300 KB.
- Before coding a redesign, give a five-line concept and explain what makes it specific to TolimooCard. Review actual 360px screenshots twice before handoff. In each pass remove one element and fix the three weakest points. Check 320, 360, 390, 430, 768 and 1280px layouts.
