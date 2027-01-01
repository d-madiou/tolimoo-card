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
- `public/` contains public assets only. Everything in it is published.
- `brand/` holds the brand masters, which are not published.
- `wrangler.json` is the deployed Worker config. `cloudflare.config.ts` reads it for dev and build.

## Rules

- Never commit secrets. Keep local values in ignored .env or .dev.vars files.
- Never put clean HD templates in public/ or src/. Keep them private until payment.
- Write all user-facing text in French. Write code and comments in English.
- Design for 360px screens first and keep the bundle light.
- Ask before adding libraries outside the stack.
- Run npm run typecheck, npm run lint and npm run build before handoff.
- Get approval before committing, pushing or deploying.

## Mobile app design system

It must look like a shipped app from a senior mobile team. These rules replace older ones that conflict.

### Color

- Use Tailwind tokens from `src/index.css`. Keep template palettes and fonts independent from the UI.
- Text and icons use these pairs only: white on #1F06AC, bold white on #FF6800, #14102B on white, #14102B on neutral gray #EDEDF0, white on #14102B. Search placeholders may use #14102B at 70% on white.
- Never put text or an icon on a pale tint of its own color. There is no primary-soft color.
- Keep the UI to one blue plus orange actions. Wedding cards bring the other colors. The three Accueil banners are green, blue and orange in that order, with white text and one subtle vector pattern each. The orange banner has a white button. Quick actions are plain accent orange.
- Selected chips are solid blue with white text. Unselected chips are neutral gray with dark text.
- Status and “Bientôt” use plain text or the neutral gray pair. Never a tinted pill.
- No colored strip on one side of a card and no half-colored boxes.
- Only the main header and Welcome use a gradient, between #12036B and #1F06AC. On blue, the main action is accent orange. On white, it is primary blue.

### Icons

- Use only `@phosphor-icons/react`. Icons are 24px, Regular by default. The active tab uses Fill.
- Shortcuts use white 32px Fill icons on plain orange tiles, with the label below.
- Choose the exact meaning, such as an invitation, a photo or a wallet. Never sparkles, magic wands, rockets or lightning bolts.
- No icon beside text that is already clear. Align the visible glyph with the margin, not its touch area.

### Mobile patterns

- Use full-width rows with thin inset dividers for Aide, Mes cartes and settings. Not stacks of floating cards.
- Use `BottomSheet` for filters, choices and short help, with a drag handle and dimmed background. Never a centered popup.
- The blue header collapses into a compact search bar on scroll.
- Carousels run edge to edge, snap and cut off the next item.
- Every touch target answers on press with a slight scale or darker shade. No hover-only effects.
- Use skeletons shaped like the real content. No spinners.
- Keep touch targets at least 44px with visible keyboard focus. Respect reduced motion and safe areas.

### Shape, depth and rhythm

- Three radii only: 8px small elements, 14px buttons and fields, 20px sheets. Card templates and photo crops keep their own real shape.
- No border and shadow on the same element. Shadows only on sheets, the center tab and wedding cards.
- No card inside a card, except a wedding card render on a banner.
- The side margin is 16px on every mobile screen and everything aligns to it. Use a 4px spacing scale.
- Use one large element, then compact ones. Never three sections in a row with the same layout.
- Use at most three text sizes per section. Keep text at least 14px, form fields 16px and tab labels 12px.
- Use Geist Variable from Fontsource, Latin subset with swap, then Inter, system-ui and sans-serif.

### Images and words

- Real card renders take the visual attention, not UI decoration.
- Titles name the content directly. No small label above them and no subtitle that repeats them.
- Write short, natural French. Remove sentences that only sound like marketing.
- Keep previews small and sharp with WebP and lazy load below the first screen. Optimize for slow connections and low-cost Android phones. Test at 360px first. Give desktop its own comfortable width with tabs at the top.
- Read the price from `src/config.ts` on the Worker. Keep contact and payment settings in the Worker secret `PAYMENT_CONFIG`. Use tabular numbers with non-breaking spaces as in 5 000 GNF. Only offer WhatsApp contact when a real number is configured. No fabricated users, avatars, popularity, ratings, counts or reviews. No notification or profile controls. Every visible action must work.

## Screens and navigation

- The current review covers Welcome and Accueil only. Wait for approval before building additional tabs. During review, shortcuts may show relevant Accueil content in place. Keep the existing creation flow usable.
- Show an install banner above the tabs on Accueil when the browser allows installation, with written steps on iPhone. Once closed, it stays away for a week.
- Show a deep blue splash with the animated logo on every page load, for about two seconds. It is inline in `index.html`.
- Show Welcome on the first visit to the root only. Skip deep links. Use `public/welcome.webp` fading to deep blue, with three upright card renders as fallback. Use “Votre carte de mariage, prête en 2 minutes.”, one supporting line and “Commencer”.
- Accueil includes a header with logo, greeting, share, Mes cartes and help buttons, a title, the price line and search, then swipeable event chips, then an auto-scrolling carousel of three short banners with position dots (featured design with price, free preview, steps). Auto-scroll stops once the user interacts and respects reduced motion. Only Mariage is available. Mark Baptême, Anniversaire and Fiançailles “Bientôt”. Show four shortcuts per row, and “Nouveaux modèles” with “Voir tout”. On-device photos are explained in Aide. Show “Reprendre ma carte” only with a saved draft.
- Every card uses a 4:5 ratio so Facebook does not crop it: a 1080 × 1350 base, 540 × 675 public WebP renders, and private 2160 × 2700 frames in KV. Thumbnails show the whole card.
- Use different temporary wedding templates with licensed or fictional sample imagery. The shared list in `src/templates/weddings.ts` drives Accueil and template selection.
- In the approved next phase, give Accueil, Modèles, Créer, Mes cartes and Aide distinct URLs, back navigation and independent scroll restoration. Fix tabs at the bottom on mobile with a raised central Créer action and clear active states. Creation steps have no tabs and keep their main action fixed at the bottom.
- Modèles will have search, style and color filters in a bottom sheet, a two-column grid with names and prices, and a larger preview with “Utiliser ce modèle”.
- Mes cartes will store drafts only on this device without an account. Provide Modifier, Supprimer and an empty state with “Créer ma carte”. Explain that clearing browser data deletes drafts.
- Aide will explain the steps and payment, answer common questions and offer configured WhatsApp contact.

## Orders

- Use D1 for order data, references, audit events and rate limits. Keep HD WebP files in ignored `private/hd/` and the private HD namespace. Never add photos to a request.
- Render downloads locally after approval. Only the Worker can change order state or price. Authenticated admins can correct card text. After approval, the private order link also lets customers edit the card text, photo and template without paying again. Only serve HD for the currently saved template. Split customer details into two screens for names and timing, then venue and messages.
- Keep private links, cookies, customer numbers and Worker secrets out of logs and Git. Use disposable values with `npm run test:orders`.
