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
- Booking: `book.tsx` puts the Cal.com calendar on `/ai`, with a plain link above it. Every other "Book a call" link opens it in a dialog (`cal-modal.tsx`).
- Customer login: `/login` goes to Stripe's customer portal (`src/lib/portal.ts`), switched on in Stripe. Each order stays one Stripe customer, so all its invoices are there.
- Prices already include card fees; never add a fee on top.
- "24 hours" means the homepage draft, counted from the first payment. Only with the rush does it mean a first version of every page, counted from payment and a finished brief. It never means a finished site. Example screens stay labelled "Example".
- The share image is `public/og.jpg`. After changing `src/app/og/route.tsx`, open `/og` and save it as a JPEG under 300KB.

Settings are named in `src/lib/`. Never commit their values. `/api/health` says whether enquiries can get through.

Safari: `tan(atan2(...))` needs its lengths in a registered property (`--cw`, `--ch` in `globals.css`), or pictures come out the wrong size. Check pictures and the closing light there too; the browser tests only use Chromium.

Search data: `src/lib/meta.ts` (titles, share cards, who MRCJK is), `sitemap.ts`, `/llms.txt`. Previews are never indexed (`next.config`).

Checks: `npm run lint`, `npm test`, `npm run build`, `npm run typecheck` (after a build), `npm run test:e2e` (after a build). Tests never contact real services.

## Design system

The tokens are the source of truth: colors in `src/app/globals.css`, shadows and fonts in the Tailwind config. Use them instead of new hex values; only brand logos and product scenes have their own colors.

- Color: near-black canvas, white ink, `muted` grey, `stone` panels, hairlines at `ink/10`, `danger` for errors. Dark is the default; visitors can pick light in the footer or phone menu. Both must meet AA.
- Type: one grotesque (Inter Tight), regular weight. Each section opens with a white line and a grey line at the same size. Sizes are 12, 13, 14, 16, 17, 20, 24, 30, 36 and 44px, section headlines 36, 44 or 56px (`HEAD` in `ui.tsx`), a page's own headline 40, 56 or 72px, and `HUGE` for the homepage headline and the three names, never others. Geist Mono only for step numbers, statuses and example screens.
- Pictures: drawn in code, labelled "Example". Their small text and colors are part of the picture. Prices and service names wrap, never "…".
- Live websites: `src/components/site-screen.tsx`, a computer with a phone beside it. They show only the site's opening section, filling the screen, never further down the page. Pictures are in `public/work`, in layers: `<shot>-back.webp` moves (or `-back1` to `-back4`, stills from its film), `<shot>-front.webp` holds the bar, words and buttons and stays still, so nothing is cut off. `<shot>-mobile.webp` is one screen of 390x844. Taken from the live site with banners and floating buttons hidden. Nothing may cover the site's own words. Moving pictures keep a pause button and stay still for reduced motion.
- Logo: lowercase `mrcjk`, heavy and tight, no symbol (`wordmark.tsx`; the icon is its m, `app/icon.svg`). In sentences the name is MRCJK. The footer ends on it at full width.
- Three services with one name each: Build (websites), Discover (search), Grow (AI automation). The names live once, in `pillarNames` in `site.ts`, and always have a plain word beside them. The three count equally.
- Homepage (`home.tsx`): the opening, selected work, the three services, how a website goes with every price, Chris (`maker.tsx`), then "What needs doing first?" (`start-here.tsx`). Headline: "Websites that make you money". The line above it says what MRCJK is.
- The opening: `journey.tsx`. One made-up business goes through all three: its website, being found, then a job AI prepares and the visitor says yes to. A typed name (`typed-name.ts`, in the browser only, as plain text) lands on each. The tabs work by keyboard. It pauses, and is still for reduced motion.
- Pages, one question each. `/websites`: the diner's picture, one morning in four pictures (`morning.tsx`), the page you can pull, what's included, the tools. `/search`: `found.tsx`, SEO beside AEO, the two services, what nobody can promise. `/ai`: the workflow, who decides what, a live product, the calendar. `/services`: the three side by side. `/pricing`: the order menu, the two payments, the rush, the retainer. `/work` and a story for each website (`/work/[slug]`). `/guides`: plain answers (`src/content/guides.ts`).
- The workflow: `workflow.tsx` on `/ai`. A job in seven steps for a made-up plumbing company, always labelled "Simulation". It stops for a yes before anything that costs money, and keeps one height on every step.
- "24 hours": wherever the rush is sold, `draft-or-rush.tsx` sets it beside the draft every website gets.
- `/start` asks what's needed first when the link names nothing. A link with `?pick=` goes straight to that service.
- Work stories: only what can be checked on the live website, with my part named. No results unless they are real. Past brands say "often through agencies".
- Example websites: real pages in `public/e` (one HTML file each, `?home`, `?product`, never `#`), laid by the browser onto pictures of real screens in `public/shots` (`src/content/shots.ts` holds each screen's corners, `shot.tsx` draws them). `[data-name]` marks where a typed name goes. Text in them shows at about 11px or more. Nothing in front of a screen covers its words.
- Pull the edge: `pull.tsx`, on `/websites`. A real page from `public/e` lays itself out again as its edge is dragged. Arrow keys work.
- `/work` (`work.tsx`): each live website whole, never cropped, each with its own layout. Pictures in `examples/` are not on the site for now; after changing one, run `CHROMIUM_PATH=<chromium> node examples/render.cjs <name>`. The photos are from Unsplash, under its free license; `examples/photos/sources.txt` lists them.
- Pictures are filled in: real words, times and prices, never grey bars or empty boxes. Any paused frame looks finished.
- Client logos open with "I've made work for the world's biggest brands. Now it's your turn." It means past work, never a current partnership.
- Logos: `public/logos`, each brand's current mark, uncropped and in its own colors. They show what a service uses or covers.
- WhatsApp: `whatsapp.tsx`, bottom right on every page. It hides while a main button or picture (`data-main`) or a footer link is under it, and on the way down every page.
- Prices that change count to the new amount in 400ms (`count.tsx`), and the line just added lights up.
- Retainer: `retainer.tsx` and `retainer-month.tsx` on `/pricing#retainer`, nine requests from one flower shop in one month. Pressing one opens its finished piece; it plays by itself until someone picks one, and is swiped on a phone. The pieces are in `shop-scenes.tsx`.
- Service pictures: `diner-scenes.tsx` (one diner), drawn on a 640px artboard and scaled as one piece (`stage.tsx`), so text in them is 21px or more. Give a picture at the top of a page `first`, so it shows before any script runs. `turns.tsx` lets them tell their story one at a time, with a pause button.
- Floors: every section is a `Floor` (`floor.tsx`), `night` or `paper`, black, white and grey only: color stays inside pictures and client work. Neighbors never share a floor or a layout. Same space above and below, round top corners. `Grow` brings a picture up to size with the scroll. Cards in a row are swiped on a phone (`.swipe`), never stacked into a long column. A scene that holds must fit a 390x664 screen.
- Wherever a service is listed, its logos are with it (`logos` in `site.ts`, `<Marks>`).
- Questions: five at most on a page (`faqsOn` in `site.ts`), then "Ask Chris on WhatsApp". Anything a buyer must know first is also by the price or in the order steps.
- On a phone the order box comes straight after the choices. The brief shows its four required questions and folds the rest.
- Closing section: a wall lit through a window, with the visitor's own deadline (`wall.tsx`: headline, buttons, light). `/websites` has the full one, `close-day.tsx`: the 24 hours after someone pays, while an example homepage goes from brief to finished draft. It plays once, when its time ruler comes into view, then only leaves move; the time can be dragged. Any moment looks whole: the color lands exactly over the drawing. Most other pages have the quiet one, `close.tsx`: Chris's photo in the light of the visitor's own hour, moving only with the scroll. The headline always says "homepage draft", really 24 hours from now, and the line under the buttons says the hours run from paying. Its headline is 36 or 48px.
- The light: `lib/daylight.ts` draws only light (WebGL, laid over real HTML with `multiply`, or see-through in Safari's engine, which doesn't always multiply a canvas), sun by day and moonlight by night. The wall is dark in dark mode and pale in light mode, and fades into the page at both ends. Words on the wall sit where the light is held back: check their contrast at several hours after changing it.
- Footer: on the homepage only (`ask`), "Ask AI about Chris Knight" takes any question (`ask-ai.tsx`); "Your business" has two blanks for the visitor's trade and city. Gemini's and Copilot's links can't carry a question, so it is copied to paste. Then four short lists of links, the wordmark at full width, and log in, privacy and the light switch. Keep the bottom right free for WhatsApp.
- Moving picture: `src/components/flow.tsx`, "searches in, customers out". Lines draw from what customers ask, into a website, out to calls and orders. It never leaves the page's sides and has a pause button.
- Buttons: `src/components/button.tsx`. Pills, 44px tall; one primary per section, grey secondary. Two together go one per row, same width. The phone's top bar is only the wordmark and the menu.
- Layout: content up to 1280px wide, built from `src/components/ui.tsx` (PageTop, Head, Steps, Faq) and the closing section. One h1 per page, 44px targets, no sideways scroll from 320px.
- Motion: small rise on load and scroll, line drawings that draw themselves, a slow light on one panel's edge. Hover changes take 75 to 150ms, line drawings 460ms a stroke. Pointing at a drawing dims its neighbors and draws it again. All off for reduced motion.
