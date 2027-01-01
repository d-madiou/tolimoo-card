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

## Mobile app design system

- Build a rich, compact mobile app inspired by Grab and Touch ’n Go. Use the supplied two-screen reference for density, visual depth and finish. Use TolimooCard branding and original wedding visuals. These rules supersede previous landing page directions.
- Use Tailwind tokens from `src/index.css` for UI colors and typography. Keep template palettes and fonts independent. Use Geist Variable from Fontsource, Latin subset with swap, then Inter, system-ui and sans-serif. Use strong titles, short French labels, a 4px spacing scale and legible contrast. Keep text at least 14px, form fields at least 16px and tab labels at least 12px. Keep every touch target at least 44px with visible keyboard focus.
- Use primary #1F06AC to deep #12036B for headers and Welcome. Subtle gradients are allowed here. White content rises over blue with large rounded top corners. On blue use an accent #FF6800 primary action with ink #14102B text. On white use primary blue with white text. Use only Lucide for UI icons. Soft colored shortcut tiles and filled active tabs are appropriate. Respect reduced motion and device safe areas.
- Use compact, useful content and natural horizontal swipes without horizontal page overflow. Keep previews small and sharp with WebP and lazy load below the first screen. Optimize for slow connections and low-cost Android phones. Test at 360px first. Give desktop its own comfortable width with tabs at the top.
- Keep the price and contact in `src/config.ts`. Use tabular numbers with non-breaking spaces as in 5 000 GNF. Only offer WhatsApp contact when a real number is configured. No fabricated users, avatars, popularity, ratings, counts or reviews. No notification or profile controls. Every visible action must work.

## Screens and navigation

- The current review covers Welcome and Accueil only. Wait for approval before building additional tabs. During review, shortcuts may show relevant Accueil content in place. Keep the existing creation flow usable.
- Show Welcome on the first visit to the root only. Skip deep links. Use `public/welcome.webp` fading to deep blue, with a large rendered invitation fallback. Use “Votre carte de mariage, prête en 2 minutes.”, one supporting line and “Commencer”.
- Accueil includes a greeting, search, help, swipeable event chips and a featured design with price and “Créer”. Only Mariage is available. Mark Baptême, Anniversaire and Fiançailles “Bientôt”. Show four shortcuts per row, “Nouveaux modèles” with “Voir tout”, and swipeable banners about the free preview, on-device photos and help. Show “Reprendre ma carte” only with a saved draft.
- Use six different temporary wedding templates with licensed or fictional sample imagery. The shared list in `src/templates/weddings.ts` drives Accueil and template selection.
- In the approved next phase, give Accueil, Modèles, Créer, Mes cartes and Aide distinct URLs, back navigation and independent scroll restoration. Fix tabs at the bottom on mobile with a raised central Créer action and clear active states. Within creation steps, replace tabs with a fixed Continuer action.
- Modèles will have search, style and color filters, a two-column grid with names and prices, and a larger preview with “Utiliser ce modèle”.
- Mes cartes will store drafts only on this device without an account. Provide Modifier, Supprimer and an empty state with “Créer ma carte”. Explain that clearing browser data deletes drafts.
- Aide will explain the steps and payment, answer common questions and offer configured WhatsApp contact.
