# mrcjk.com

Next.js 15 site for Chris Knight's web design business, for businesses in the US, UK and Canada, hosted on Vercel. A push to `main` goes live, so work on a branch and ask Chris first.

- Prices, services and copy: `src/content/site.ts`. US English. Keep copy short and plain.
- One wording for everyone: name the US, UK and Canada, never by location.
- US dollars only, for every visitor: prices, requests, payments and links. The server ignores any currency a browser sends. Pages render per request (`dynamic` in `layout.tsx`), so switching payment on or off shows at once.
- What is sold: `services` in `site.ts`. A website (from $1,495); with it, the 24-hour rush ($299) and hosting ($99 a month from launch), neither ever ticked for the customer; SEO and AEO or a Google Business Profile for a site they already have; AI automation (from $1,495, agreed on a call at `/ai`); the retainer ($2,995 a month, `/pricing#retainer`; the old `/retainer` goes there). `src/lib/basket.ts` works out what is due when.
- Ordering: `/start` (`funnel.tsx`, links like `/start?pick=website,rush`): email, options, then Stripe, or a request to Chris while payment is off. One id follows an order from the first email to the last payment. The email is saved first (`api/lead`), and failing there never stops an order. The brief comes after paying, on a private link (`/brief`).
- One rush a day and three retainers at a time: `limits` in `site.ts`, counted in `src/lib/places.ts`. Never show a count or a timer that isn't real.
- Reminders to customers (`src/lib/leads.ts`) are off unless `REMINDERS_ENABLED=true`. One each, with a link to stop.
- Enquiries: `src/app/api/enquiry` saves, emails Chris, then confirms to the visitor (`src/lib/enquiries.ts`). It only says "sent" if the enquiry was saved or emailed. `/api/cron/enquiries` retries failed emails.
- Payments: `src/app/api/checkout` and `src/app/api/stripe/webhook`. Off unless the store is set up and `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and `CHECKOUT_ENABLED=true` are all set. A website is paid half to start and half when it's completed; the rush in full at the start.
- What's left of a website: the "paid" email holds signed links for the second half and the hosting. Work agreed first gets its links from `/quote`, in the email about the request (`src/lib/pay-link.ts`). Links need payment on and the store set up, so nothing is paid twice.
- Booking: `book.tsx` puts the Cal.com calendar on `/pricing` and `/ai`, with a plain link above it. Other "Book a call" links open it in a dialog (`cal-modal.tsx`).
- Customer login: `/login` goes to Stripe's customer portal (`src/lib/portal.ts`), switched on in Stripe. Each order stays one Stripe customer, so all its invoices are there.
- Prices already include card fees; never add a fee on top.
- "24 hours" means the homepage draft, counted from the first payment. Only with the rush does it mean a first version of every page, counted from payment and a finished brief. It never means a finished site. Example screens stay labelled "Example".
- The share image is `public/og.jpg`. After changing `src/app/og/route.tsx`, open `/og` and save it as a JPEG under 300KB.

Settings are named in `src/lib/`. Never commit their values. `/api/health` says whether enquiries can get through.

Checks: `npm run lint`, `npm test`, `npm run build`, `npm run typecheck` (after a build), `npm run test:e2e` (after a build). Tests never contact real services.

## Design system

The tokens are the source of truth: colors in `src/app/globals.css`, shadows and fonts in `tailwind.config.ts`. Use them instead of new hex values; only brand logos and product scenes have their own colors.

- Color: near-black canvas, white ink, `muted` grey, `stone` panels, hairlines at `ink/10`, `danger` for errors. Dark is the default; visitors can pick light in the footer or phone menu. Both must meet AA.
- Type: one grotesque (Inter Tight), regular weight. Each section opens with a white line and a grey line at the same size. Sizes are 12, 13, 14, 16, 17, 20, 24, 30 and 36px, plus the page's own headline, never others. Geist Mono only for step numbers, statuses and example screens.
- Pictures: drawn in code in `src/components/scenes.tsx`, dark in both modes, labelled "Example". Their small text and colors are part of the picture. Prices and service names wrap, never "…".
- Live websites: `src/components/site-screen.tsx`, a computer with a phone beside it. They show only the site's opening section, filling the screen, never further down the page. Pictures are in `public/work`, in layers: `<shot>-back.webp` moves (or `-back1` to `-back4`, stills from its film), `<shot>-front.webp` holds the bar, words and buttons and stays still, so nothing is cut off. `<shot>-mobile.webp` is one screen of 390x844. Taken from the live site with banners and floating buttons hidden. Nothing may cover the site's own words. Moving pictures keep a pause button and stay still for reduced motion.
- Homepage: the small line above the headline is "Get discovered by" and six AI assistants' logos (`logos.tsx`), where customers look, never partners. "AEO and SEO websites for the US, UK and Canada" stays in the page title and above the moving picture. Then it opens with the live websites as a stack (`site-stack.tsx`, dragged on a phone), then the menu as an order that adds up (`order-builder.tsx`: logos under each service, one total and the monthly price; the running total stays on screen on a phone). `categories` in `site.ts` are kinds of business I build for, shown as examples, never as past clients. The last section has Chris's photo.
- The homepage is `src/components/home.tsx`: the promises under the headline, a line for each website and kind of business, four pictured steps (`step-scenes.tsx`: one example restaurant, from its order to its first booking, so names, days and times must match). Before the last section, `settle.tsx`: customers' questions drift in the dark and settle into a booking.
- Put your name on it: `name-it.tsx`, on the homepage. A typed business name lands on a finished website, its phone, a Google result and an AI answer, all labelled Example. The name stays in the browser and goes in as plain text. The websites are real pages in `public/e` (one HTML file each, pages switched by `#home`, `#product`; `page.js` walks through them and stops only where a part starts, so no line is cut). `[data-name]` marks every place the name goes. The browser lays them onto pictures of real screens in `public/shots`; `src/content/shots.ts` holds each screen's corners and is written with the pictures. Every business has its own idea, logo, type, colors and set, and its photos are made for it as one series. Nothing in front of a screen may cover its words.
- Pull the edge: `pull.tsx`, beside "Every website includes". A real page from `public/e` lays itself out again as its edge is dragged from a computer to a phone. It moves by itself once, then waits. Arrow keys work.
- Ask the receptionist: `receptionist.tsx`, in the AI section. Three questions, each a fixed script for a made-up dental office: the answer types, the diary changes, a text goes out. Nothing is sent.
- A typed business name is shared through `src/lib/typed-name.ts`, in the browser only: the example websites and the last picture ("Booked with ...") use it.
- Example websites on `/work`: `sector-tabs.tsx` shows one for each kind of business, on a computer and a phone, scrolling by itself. The pages are plain HTML in `examples/`; after changing one, run `CHROMIUM_PATH=<chromium> node examples/render.cjs <name>` to redraw its pictures in `public/examples`. Each has its own photos, colors, type and layout, a made-up "Your ..." name and a 555-01xx number. No reviews, results or real businesses. The photos are from Unsplash, under its free license; `examples/photos/sources.txt` lists them.
- Pictures are filled in: real words, times and prices, never grey bars or empty boxes. Any paused frame looks finished.
- Client logos open with "I've made work for the world's biggest brands. Now it's your turn." It means past work, never a current partnership.
- Logos: `public/logos`, each brand's current mark, uncropped and in its own colors. They show what a service uses or covers.
- Looping pictures: `moving.tsx` plays the Design, SEO and AEO cards while on screen, with a pause button. Each rests on a complete frame when paused, and cards stay solid, so no words show through. Pictures of websites come from `public/examples` through `example-shot.tsx`.
- WhatsApp: `whatsapp.tsx`, bottom right on every page. It hides while a main button or picture (`data-main`) or a footer link is under it, and on the way down a phone page.
- Prices that change count to the new amount in 400ms (`count.tsx`), and the line just added lights up.
- Retainer: `retainer-month.tsx` on `/pricing#retainer`, nine requests from one flower shop in one month. Pressing one opens its finished piece from behind the bouquet, which travels between them; it plays by itself until someone picks one, and is swiped on a phone. The pieces are in `shop-scenes.tsx`.
- Service pictures: `diner-scenes.tsx` (one diner: website, search, Maps, a call answered) on `/services`, `/pricing` and the first order step, and `plumber-scenes.tsx` (one plumber: the six jobs on `/ai`). Each business has its own type, colors and cut-out photo (`public/examples/bouquet.webp`, `pancakes.webp`, `sink.webp`, from `examples/photos`). They are drawn on a 640px artboard and scaled as one piece (`stage.tsx`), so text in them is 21px or more. Nothing covers their words.
- Wherever a service is listed, its logos are with it (`logos` in `site.ts`, `<Marks>`).
- Questions: five at most on a page (`faqsOn` in `site.ts`), then "Ask Chris on WhatsApp". Anything a buyer must know first is also by the price or in the order steps.
- On a phone the order box comes straight after the choices. The brief shows its four required questions and folds the rest.
- Footer: "Ask AI about Chris Knight" shows its question. Gemini's and Copilot's links can't carry one, so it is copied to paste.
- Moving picture: `src/components/flow.tsx`, "searches in, customers out". Lines draw from what customers ask, into a website, out to calls and orders. It never leaves the page's sides and has a pause button.
- Buttons: `src/components/button.tsx`. Pills, 44px tall; one primary per section, grey secondary. Two together go one per row, same width. The phone's top bar is only the wordmark and the menu.
- Layout: open sections up to 1280px wide, built from `src/components/ui.tsx` (PageTop, Head, Steps, Faq, Close). One h1 per page, 44px targets, no sideways scroll from 320px.
- Motion: small rise on load and scroll, line drawings that draw themselves, a slow light on one panel's edge. Hover changes take 75 to 150ms, line drawings 460ms a stroke. Pointing at a drawing dims its neighbors and draws it again. All off for reduced motion.
