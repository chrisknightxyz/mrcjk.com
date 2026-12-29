# mrcjk.com

Next.js 15 site for Chris Knight's web design business, for businesses worldwide, hosted on Vercel. A push to `main` goes live, so work on a branch and ask Chris first.

- Prices, services and copy: `src/content/site.ts`. UK English, US dollars.
- Enquiries: `src/app/api/enquiry` saves, emails Chris, then confirms to the visitor (`src/lib/enquiries.ts`). It only says "sent" if the enquiry was saved or emailed. `/api/cron/enquiries` retries failed emails.
- Payments: `src/app/api/checkout` and `src/app/api/stripe/webhook`. Off unless `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and `CHECKOUT_ENABLED=true` are all set. Services marked `request: true` are never paid for before the draft.
- Payment links: for work agreed first. The email about a request links to `/quote`, where Chris sets the price and gets signed `/pay` links (`src/lib/pay-link.ts`): two halves or all at once, and monthly. They need payment on and the store set up, so nothing is paid twice.
- "24 hours" always means the homepage draft. Example screens stay labelled "Example".
- The share image is `public/og.jpg`. After changing `src/app/og/route.tsx`, open `/og` and save it as a JPEG under 300KB.

Settings are named in `src/lib/`. Never commit their values. `/api/health` says whether enquiries can get through.

Checks: `npm run lint`, `npm test`, `npm run build`, `npm run typecheck` (after a build), `npm run test:e2e` (after a build). Tests never contact real services.

## Design system

Follows the shipped, ElevenLabs-style look. The tokens are the source of truth: colours in `src/app/globals.css`, shadows and fonts in `tailwind.config.ts`. Use them instead of new hex values; only brand logos and product scenes have their own colours.

- Colour: warm near-white canvas, black ink, `body` and `muted` greys, `stone` panels, `danger` for errors. Colour comes from gradients and logos, not the interface. Light and dark must both meet AA.
- Type: display font for headings, at light weight; sans for everything else, 16px body, 15px in lists, 12 to 14px for labels; mono only inside example screens.
- Smaller type (8 to 11px) and their own colours are only for product scenes, which are pictures of screens. Prices and service names wrap, never "…".
- White text on gradients needs `GradientArt`, which deepens the art to meet AA.
- Buttons: `src/components/button.tsx`. Pills, 44px tall; one black primary per section, white secondary.
- Layout: `band.tsx` sections between hairlines, one h1 per page, 44px targets, no sideways scroll from 320px.
- Motion: small rise on load and scroll, all off for reduced motion.
