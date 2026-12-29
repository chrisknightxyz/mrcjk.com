# mrcjk.com

Next.js 15 site for Chris Knight's web design business, for US businesses, hosted on Vercel. A push to `main` goes live, so work on a branch and ask Chris first.

- Prices, services and copy: `src/content/site.ts`. US English, US dollars. Keep copy short and plain.
- Enquiries: `src/app/api/enquiry` saves, emails Chris, then confirms to the visitor (`src/lib/enquiries.ts`). It only says "sent" if the enquiry was saved or emailed. `/api/cron/enquiries` retries failed emails.
- Payments: `src/app/api/checkout` and `src/app/api/stripe/webhook`. Off unless `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and `CHECKOUT_ENABLED=true` are all set. Websites are half at checkout and half when completed (`split` in `src/lib/basket.ts`); the paid email holds the links for the second half and the hosting. Services marked `request: true` are agreed first.
- Payment links: for work agreed first. The email about a request links to `/quote`, where Chris sets the price and gets signed `/pay` links (`src/lib/pay-link.ts`): two halves or all at once, and monthly. They need payment on and the store set up, so nothing is paid twice.
- Customer login: `/login` goes to Stripe's customer portal (`src/lib/portal.ts`), switched on in Stripe. Each buyer stays one Stripe customer, so all their invoices are there.
- "24 hours" always means the homepage draft. Example screens stay labelled "Example".
- The share image is `public/og.jpg`. After changing `src/app/og/route.tsx`, open `/og` and save it as a JPEG under 300KB.

Settings are named in `src/lib/`. Never commit their values. `/api/health` says whether enquiries can get through.

Checks: `npm run lint`, `npm test`, `npm run build`, `npm run typecheck` (after a build), `npm run test:e2e` (after a build). Tests never contact real services.

## Design system

The tokens are the source of truth: colors in `src/app/globals.css`, shadows and fonts in `tailwind.config.ts`. Use them instead of new hex values; only brand logos and product scenes have their own colors.

- Color: near-black canvas, white ink, `muted` grey, `stone` panels, hairlines at `ink/10`, `danger` for errors. Dark is the default; visitors can pick light in the footer or phone menu. Both must meet AA.
- Type: one grotesque (Geist), regular weight. Each section opens with a white line and a grey line at the same size. 16px body; mono only for step numbers and example screens.
- Pictures: drawn in code in `src/components/scenes.tsx`, dark in both modes, labelled "Example". Their small text and colors are part of the picture. Prices and service names wrap, never "…".
- White text on gradients needs `GradientArt` on the inner pages, which deepens the art to meet AA.
- Buttons: `src/components/button.tsx`. Pills, 44px tall; one primary per section, grey secondary.
- Layout: the homepage uses open sections up to 1280px wide; inner pages still use `band.tsx`. One h1 per page, 44px targets, no sideways scroll from 320px.
- Motion: small rise on load and scroll, all off for reduced motion.
