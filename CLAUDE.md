# mrcjk.com

Next.js 15 site for Chris Knight's web design business, hosted on Vercel. A push to `main` goes live, so work on a branch and ask Chris first.

- Prices, services and copy: `src/content/site.ts`. UK English, pounds.
- Enquiries: `src/app/api/enquiry` saves, emails Chris, then confirms to the visitor (`src/lib/enquiries.ts`). It only says "sent" if the enquiry was saved or emailed. `/api/cron/enquiries` retries failed emails.
- Payments: `src/app/api/checkout` and `src/app/api/stripe/webhook`. Off unless `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and `CHECKOUT_ENABLED=true` are all set. Services marked `request: true` are never paid for before the draft.
- "24 hours" always means the homepage draft.
- Pages: `/work`, `/services`, `/start` (the questions, then the request) and `/pricing` (the menu and checkout). `/ai`, `/services?add=` and `/services?bundle=` redirect.
- The share image is `public/og.jpg`. After changing `src/app/og/route.tsx`, open `/og` and save it as a JPEG under 300KB.

Settings are named in `src/lib/`. Never commit their values. `/api/health` says whether enquiries can get through.

Checks: `npm run lint`, `npm test`, `npm run build`, `npm run typecheck` (after a build), `npm run test:e2e` (after a build). Tests never contact real services.

## Design system

Outside at dusk, a lit room inside. The homepage is one screen that never scrolls: a line, a button, four tabs and a gap of lamplight. Each tab opens a light room. The tokens are the source of truth: colours in `src/app/globals.css`, the rest in `tailwind.config.ts`. Don't add hex values.

- Colour: `.dusk` (slate) and `.lit` (near-white) set every token; use `ink`, `body`, `muted`, `room` inside them. `lamp` is the only accent: the main button on dusk, and the light. All text meets AA. There is no dark mode switch.
- Type: Familjen Grotesk for everything. Sizes `t-xl`, `t-lg`, `t-md` and 16px body; 14px only for small print. The small line above each page's large one is the `h1`, kept for search.
- Shape: hairlines (`rule`) and space, not cards. 2px corners. No gradients except the lamp, no client or platform logos, no icons beyond plus, tick and close.
- Buttons: `btn` with `btn-main`, `btn-lamp` or `btn-line`. One main button per section.
- Pages: put them in `src/app/(rooms)`, which adds the tabs and footer (`src/components/shell.tsx`), and start with `Title`.
- Motion: one idea, the gap opening. Off for reduced motion.
- 44px targets, visible focus, no sideways scroll from 320px.
