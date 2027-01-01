import { currencyName, price, type Currency } from "@/lib/currency";

// All copy, prices and contact details for the site live here.
// Edit this file to change what the pages say; the layout reads from it.

export const site = {
  brand: "MRCJK", // The studio.
  name: "Chris Knight", // The person who runs it.
  url: "https://www.mrcjk.com",
  email: "chris@mrcjk.com",
  serves: ["United States", "United Kingdom", "Canada"],
  role: "AI product engineer",
  what: "Independent AI product engineering studio",
};

// The other ways to reach Chris, offered beside the form and when it can't send.
export const contact = {
  // WhatsApp number in international format, digits only, e.g. "447700900123".
  whatsapp: "14244662230",
  // Cal.com booking link: a 15-minute call.
  calUrl: "https://cal.com/chrisknightxyz/meeting",
};

// Footer links. A link with an empty url is hidden until it's filled in.
export const social = [
  { name: "LinkedIn", url: "https://www.linkedin.com/in/chrisknightxyz" },
  { name: "X", url: "https://x.com/chrisknightxyz" },
  { name: "Instagram", url: "https://www.instagram.com/chrisknightxyz" },
  { name: "GitHub", url: "https://github.com/chrisknightxyz" },
];

export const mailto = (subject: string, body = "") =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

// Every price on the site, in US dollars. Each ends in 95. Card fees are inside them.
export const quoted = {
  website: 1995,
  rush: 295,
  care: 95,
  seoSetup: 995,
  profile: 495,
  automation: 1495,
  retainer: 2995,
};

// Beside every list of prices: they're starting prices, and the work decides the rest.
export const scopeNote = "Final price subject to a review of your scope of work.";

// How many can be sold at once: one rush in any 24 hours, and this many retainer clients. Counted in src/lib/places.ts.
export const limits = { rush: 1, retainer: 3 };

// Platform logos (public/logos). Trademarks of their owners; shown to say where the work appears.
type Logo = { name: string; src: string; mono?: boolean };
const logoList = {
  chatgpt: { name: "ChatGPT", src: "/logos/openai.svg", mono: true },
  claude: { name: "Claude", src: "/logos/claude.svg" },
  gemini: { name: "Gemini", src: "/logos/gemini.svg" },
  perplexity: { name: "Perplexity", src: "/logos/perplexity.svg" },
  copilot: { name: "Copilot", src: "/logos/copilot.svg" },
  grok: { name: "Grok", src: "/logos/grok.svg", mono: true },
  metaai: { name: "Meta AI", src: "/logos/meta.svg" },
  muse: { name: "Muse", src: "/logos/muse.webp" },
  google: { name: "Google", src: "/logos/google.svg" },
  meta: { name: "Meta", src: "/logos/meta.svg" },
  googlemaps: { name: "Google Maps", src: "/logos/googlemaps.svg" },
  vercel: { name: "Vercel", src: "/logos/vercel.svg", mono: true },
  googleanalytics: { name: "Google Analytics", src: "/logos/googleanalytics.svg" },
  googleads: { name: "Google Ads", src: "/logos/googleads.svg" },
  googlecalendar: { name: "Google Calendar", src: "/logos/googlecalendar.svg" },
  instagram: { name: "Instagram", src: "/logos/instagram.svg" },
  tiktok: { name: "TikTok", src: "/logos/tiktok.svg", mono: true },
  youtube: { name: "YouTube", src: "/logos/youtube.svg" },
  whatsapp: { name: "WhatsApp", src: "/logos/whatsapp.svg" },
  trustpilot: { name: "Trustpilot", src: "/logos/trustpilot.svg" },
  tripadvisor: { name: "Tripadvisor", src: "/logos/tripadvisor.svg" },
  figma: { name: "Figma", src: "/logos/figma.svg" },
  framer: { name: "Framer", src: "/logos/framer.svg", mono: true },
  nextjs: { name: "Next.js", src: "/logos/nextjs.svg", mono: true },
  mailchimp: { name: "Mailchimp", src: "/logos/mailchimp.svg", mono: true },
  zapier: { name: "Zapier", src: "/logos/zapier.svg" },
  shopify: { name: "Shopify", src: "/integrations/shopify.png" },
  fresha: { name: "Fresha", src: "/integrations/fresha.png" },
  booksy: { name: "Booksy", src: "/integrations/booksy.png" },
  opentable: { name: "OpenTable", src: "/integrations/opentable.png" },
  stripe: { name: "Stripe", src: "/integrations/stripe.png" },
  square: { name: "Square", src: "/integrations/square.svg", mono: true },
  doordash: { name: "DoorDash", src: "/integrations/doordash.svg" },
  quickbooks: { name: "QuickBooks", src: "/integrations/quickbooks.svg" },
  jobber: { name: "Jobber", src: "/integrations/getjobber.png" },
  calendly: { name: "Calendly", src: "/integrations/calendly.png" },
  ubereats: { name: "Uber Eats", src: "/integrations/ubereats.png" },
} satisfies Record<string, Logo>;
export type LogoId = keyof typeof logoList;
export const logos: Record<LogoId, Logo> = logoList;

// What websites are designed and built with.
export const designTools: LogoId[] = ["figma", "framer", "nextjs", "vercel"];

// The assistants shown across the site: where customers ask, not partners.
export const discoveredBy: LogoId[] = ["chatgpt", "claude", "gemini", "perplexity", "copilot", "grok"];

// Where AEO gets you recommended.
export const aiAssistants: LogoId[] = ["chatgpt", "claude", "gemini", "perplexity", "copilot", "grok", "metaai", "muse"];

// The names of the three things sold here. Change them only here: the homepage, /services and search data all read these.
// "Discover" and "Grow" don't say what they are, so a plain word always sits beside each one.
export const pillarNames = { build: "Build", discover: "Discover", grow: "Grow" };
export type Pillar = keyof typeof pillarNames;

// Everything sold here. src/lib/basket.ts adds these up and /api/checkout charges them, so this list is
// the one source of truth. once: one-off; monthly: per month, renewing until cancelled; from: a starting
// price; half: paid half to start and half when completed; add: only with a website; call: agreed on a call.
export type ServiceId = "website" | "rush" | "hosting" | "seo" | "profile" | "automation" | "retainer";
export type Service = {
  id: ServiceId;
  title: string;
  line: string;
  category: string;
  logos: LogoId[];
  once?: number;
  monthly?: number;
  from?: boolean;
  half?: boolean;
  add?: boolean;
  call?: boolean;
};

export const services: Service[] = [
  { id: "website", title: "Website", line: "Up to 5 pages, designed, written and built. Search setup included.", category: pillarNames.build, logos: designTools, once: quoted.website, from: true, half: true },
  { id: "rush", title: "24-hour rush", line: "A first version of every page in 24 hours, not just the homepage. One client a day.", category: pillarNames.build, logos: [], once: quoted.rush, add: true },
  { id: "hosting", title: "Hosting and maintenance", line: "Hosting, updates, fixes and a monthly report, from launch.", category: pillarNames.build, logos: ["vercel", "googleanalytics"], monthly: quoted.care, add: true },
  { id: "seo", title: "SEO and AEO", line: "For a site you already have. Up to 10 pages put right for Google and AI.", category: pillarNames.discover, logos: ["google", ...discoveredBy], once: quoted.seoSetup },
  { id: "profile", title: "Google Business Profile", line: "Set up for Google Maps, with photos, hours and a review link.", category: pillarNames.discover, logos: ["google", "googlemaps"], once: quoted.profile },
  { id: "automation", title: "AI automation", line: "One job taken off your hands: calls, bookings, estimates, invoices or follow-ups.", category: pillarNames.grow, logos: ["chatgpt", "claude", "googlecalendar", "whatsapp", "zapier", "stripe"], once: quoted.automation, from: true, call: true },
  { id: "retainer", title: "Monthly retainer", line: "Websites, search and automation, one request at a time.", category: "All three", logos: ["figma", "shopify", "google", "googleads", "instagram", "chatgpt"], monthly: quoted.retainer },
];

// A website already comes with these, so they're never charged on top of one.
export const inWebsite: ServiceId[] = ["seo", "profile"];

// The kinds of business I work for, and what each of the three services means for it. Not a list of past clients.
// `page` is its example website: public/examples/<page>.webp, and -phone.
export const categories: { name: string; page: string; build: string; discover: string; grow: string }[] = [
  { name: "Online shops", page: "ecommerce", build: "A store that sells while you sleep", discover: "Products on Google and in AI answers", grow: "Order updates sent, carts followed up" },
  { name: "Restaurants", page: "restaurants", build: "Menu, photos and table booking", discover: "On Maps when people are hungry", grow: "Bookings confirmed by text" },
  { name: "Hotels and travel", page: "hospitality", build: "Rooms, dates and direct booking", discover: "Found by city, view and weekend", grow: "Guest questions answered at 2 AM" },
  { name: "Beauty and spas", page: "beauty", build: "Treatments, prices and open times", discover: "Found for facials near you", grow: "Reminders sent before every visit" },
  { name: "Gyms and studios", page: "gyms-and-studios", build: "Class times and a first-visit offer", discover: "Found for classes tonight", grow: "Trials followed up until they join" },
  { name: "Health and wellness", page: "health-and-wellness", build: "Every treatment, with a time to book", discover: "Found by what hurts", grow: "Intake forms sent before the visit" },
  { name: "Dentists and medical", page: "dentists-and-medical", build: "New patients, booked in a minute", discover: "Found for the care you give", grow: "Calls answered after hours" },
  { name: "Home services", page: "home-services", build: "One big button to call", discover: "Found in the towns you cover", grow: "Estimates sent the same day" },
  { name: "Real estate", page: "real-estate", build: "Listings and home value requests", discover: "Found by street and neighborhood", grow: "New leads answered in seconds" },
  { name: "Law firms", page: "law-firms", build: "Each kind of case, in plain words", discover: "Found at the moment it's needed", grow: "New cases sorted and booked" },
  { name: "Consulting", page: "consulting", build: "What you fix, and proof you can", discover: "Found when people ask AI who to hire", grow: "Proposals drafted from your notes" },
  { name: "Agencies", page: "agencies", build: "Work first, words second", discover: "Found for what you do best", grow: "Client reports that write themselves" },
  { name: "Software", page: "saas", build: "The product on screen in one second", discover: "Plain facts for AI to quote", grow: "Demos booked while you build" },
  { name: "AI startups", page: "ai-startups", build: "A launch page that explains it fast", discover: "Found by the people you're building for", grow: "Sign-ups welcomed and sorted" },
];

// Booking, ordering and payment tools that businesses already use, by kind of business.
// Logos are each brand's own icon (public/integrations); they show what I can connect, not a partnership.
export type Tool = { name: string; url: string; logo: string };
const tool = (name: string, url: string, logo: string): Tool => ({ name, url, logo: `/integrations/${logo}` });

const t = {
  opentable: tool("OpenTable", "https://www.opentable.com/", "opentable.png"),
  resy: tool("Resy", "https://resy.com/", "resy.png"),
  sevenrooms: tool("SevenRooms", "https://sevenrooms.com/", "sevenrooms.png"),
  doordash: tool("DoorDash", "https://www.doordash.com/", "doordash.svg"),
  ubereats: tool("Uber Eats", "https://www.ubereats.com/", "ubereats.png"),
  mindbody: tool("Mindbody", "https://www.mindbodyonline.com/", "mindbodyonline.png"),
  classpass: tool("ClassPass", "https://classpass.com/", "classpass.png"),
  glofox: tool("Glofox", "https://www.glofox.com/", "glofox.png"),
  momence: tool("Momence", "https://momence.com/", "momence.png"),
  wodify: tool("Wodify", "https://www.wodify.com/", "wodify.png"),
  vagaro: tool("Vagaro", "https://www.vagaro.com/", "vagaro.png"),
  booksy: tool("Booksy", "https://booksy.com/", "booksy.png"),
  fresha: tool("Fresha", "https://www.fresha.com/", "fresha.png"),
  squire: tool("Squire", "https://www.getsquire.com/", "getsquire.png"),
  squareAppointments: tool("Square Appointments", "https://squareup.com/us/en/appointments", "square.svg"),
  setmore: tool("Setmore", "https://www.setmore.com/", "setmore.png"),
  jane: tool("Jane", "https://jane.app/", "jane.png"),
  calendly: tool("Calendly", "https://calendly.com/", "calendly.png"),
  cal: tool("Cal.com", "https://cal.com/", "cal.png"),
  jobber: tool("Jobber", "https://getjobber.com/", "getjobber.png"),
  thumbtack: tool("Thumbtack", "https://www.thumbtack.com/", "thumbtack.svg"),
  yelp: tool("Yelp", "https://www.yelp.com/", "yelp.svg"),
  quickbooks: tool("QuickBooks", "https://quickbooks.intuit.com/", "quickbooks.svg"),
  shopify: tool("Shopify", "https://www.shopify.com/", "shopify.png"),
  squareOnline: tool("Square Online", "https://squareup.com/us/en/online-store", "square.svg"),
  wix: tool("Wix", "https://www.wix.com/", "wix.png"),
  woocommerce: tool("WooCommerce", "https://woocommerce.com/", "woocommerce.png"),
};

export const bookingTools: { sector: string; tools: Tool[] }[] = [
  { sector: "Home services", tools: [t.jobber, t.thumbtack, t.yelp, t.quickbooks] },
  { sector: "Dentists and medical", tools: [t.jane, t.setmore, t.calendly, t.cal] },
  { sector: "Law firms", tools: [t.calendly, t.cal, t.quickbooks, t.yelp] },
  { sector: "Salons and med spas", tools: [t.vagaro, t.booksy, t.fresha, t.squire, t.mindbody, t.squareAppointments] },
  { sector: "Restaurants", tools: [t.opentable, t.resy, t.sevenrooms, t.doordash, t.ubereats, t.yelp] },
  { sector: "Gyms and studios", tools: [t.mindbody, t.classpass, t.glofox, t.momence, t.wodify] },
  { sector: "Ecommerce", tools: [t.shopify, t.squareOnline, t.wix, t.woocommerce] },
];

export const paymentTools: Tool[] = [
  tool("Stripe", "https://stripe.com/", "stripe.png"),
  tool("Square", "https://squareup.com/us/en", "square.svg"),
  tool("PayPal", "https://www.paypal.com/us/home", "paypal.png"),
  tool("Venmo", "https://venmo.com/", "venmo.svg"),
  tool("Klarna", "https://www.klarna.com/us/", "klarna.png"),
  tool("Apple Pay", "https://www.apple.com/apple-pay/", "applepay.svg"),
  tool("Google Pay", "https://pay.google.com/", "googlepay.svg"),
];

// Brands from earlier work, before this studio. `mono` marks are one color and turn white on a dark ground.
// Logos: Simple Icons (simpleicons.org); the Manchester City crest is the club's current badge.
// h: each logo's height in the strip, so the four read at the same optical size.
export const clients: { name: string; logo: string; mono?: boolean; h: string; url: string }[] = [
  {
    name: "Snapchat",
    logo: "/clients/snapchat.svg",
    mono: true,
    h: "h-9",
    url: "https://www.thedrum.com/news/pepsi-max-among-first-uk-brands-embrace-snapchat-sponsored-lenses-chelfie-valentines",
  },
  { name: "Nike", logo: "/clients/nike.svg", mono: true, h: "h-5", url: "https://www.nike.com/" },
  { name: "Google", logo: "/clients/google.svg", mono: true, h: "h-8", url: "https://forever-beta.com/case-study/google/" },
  { name: "Manchester City", logo: "/clients/manchester-city.png", h: "h-10", url: "https://www.theguardian.com/sport/2018/aug/19/manchester-city-fantom" },
];

// Work before these websites, each with the page that shows or reports it.
export const portfolio: { name: string; title: string; kind: string; source: string; url: string }[] = [
  { name: "Superjoi", title: "Creator economy startup raises $2.5 million", kind: "Press", source: "Business Insider", url: "https://www.businessinsider.com/exclusive-creator-economy-startup-superjoi-raises-25-million-2022-4" },
  { name: "Clokka", title: "Watch selling app", kind: "Product design", source: "Figma prototype", url: "https://www.figma.com/proto/rtYaAoxFtYONCArs3OPVf1/Clokka?node-id=7114-547&t=1zVbBk0EcFZ4t2SN-1" },
  { name: "Manchester City and Fantom", title: "In the news, 2018", kind: "Press", source: "The Guardian", url: "https://www.theguardian.com/sport/2018/aug/19/manchester-city-fantom" },
  { name: "Snapchat and Pepsi Max", title: "Among the first UK brands on Sponsored Lenses", kind: "Press", source: "The Drum", url: "https://www.thedrum.com/news/pepsi-max-among-first-uk-brands-embrace-snapchat-sponsored-lenses-chelfie-valentines" },
  { name: "Google", title: "Agency case study", kind: "Case study", source: "Forever Beta", url: "https://forever-beta.com/case-study/google/" },
];

// Live websites, in the order they're shown. shot: the pictures of its opening screen in public/work. film: how many
// stills from the site's own film. drift: how the back moves, if not slowly closer.
// `job` is what the site has to do for the people who open it, `part` is what I did, and `there` is what anyone can
// see on the site today. No results are claimed, because none are published.
export const caseStudies: { name: string; short: string; slug: string; url: string; domain: string; own?: boolean; soon?: boolean; shot: string; film?: number; drift?: "cards" | "light" | "still"; sector: string; line: string; pillars: Pillar[]; job: string; part: string[]; how: string; there: string[]; inside?: { src: string; say: string }[] }[] = [
  {
    name: "The London Grooming Company", short: "London Grooming", slug: "london-grooming",
    url: "https://www.londongrooming.com", domain: "londongrooming.com",
    shot: "london-grooming", film: 4, sector: "Online store",
    line: "An online store for men's hair, beard, shave and skin care, made in England.",
    pillars: ["build"],
    job: "Most men don't know which product suits them. The store has to help them choose before it asks them to buy.",
    part: ["Design"],
    how: "Film and full-size photography set the tone, then the store gets practical: answer four taps and it builds a routine.",
    there: ["A routine builder", "Kits and bundles", "Shopping by collection", "Filters for hair type and finish"],
    inside: [{ src: "/work/london-grooming-2.webp", say: "Four questions, for people who don't know where to start" }, { src: "/work/london-grooming-3.webp", say: "The whole range, for people who do" }],
  },
  {
    name: "HackHouse", short: "HackHouse", slug: "hackhouse",
    url: "https://www.hackhouse.xyz", domain: "hackhouse.xyz",
    shot: "hackhouse", sector: "Community",
    line: "A public directory of Canadian tech founders, operators and investors.",
    pillars: ["build"],
    job: "Founders need to find each other, and the people who back them, without knowing anyone first.",
    part: ["Design"],
    how: "One search box on the first screen. The directory is open to everyone, and joining is by application.",
    there: ["People and company profiles", "Launches", "Jobs", "Membership by application"],
    inside: [{ src: "/work/hackhouse-2.webp", say: "Companies building in Canada, searchable by anyone" }],
  },
  {
    name: "Informativ", short: "Informativ", slug: "informativ",
    url: "https://informativ.ai", domain: "informativ.ai",
    shot: "informativ", film: 4, drift: "still", sector: "Technology",
    line: "A website for a company that works out why people choose what they choose.",
    pillars: ["build", "discover"],
    job: "Informativ finds the reason behind a choice, which is hard to picture. People had to see the idea before they would read about it.",
    part: ["Design and build", "Motion", "Press page", "SEO and AEO"],
    how: "One drawing carries the whole site. Records run in as blue lines, meet at one point, the reason, and run out as what happens next. Then you can pick a question and try a change yourself.",
    there: ["A decision map you can try", "A blind test, shown step by step", "A press page with words and logos to take", "Light and dark"],
    inside: [{ src: "/work/informativ-2.webp", say: "Pick a question, then a change. The data is an example" }, { src: "/work/informativ-3.webp", say: "How a blind test works, before anyone asks for one" }],
  },
  {
    name: "Richard Knight, ACSI", short: "Richard Knight", slug: "richard-knight",
    url: "https://www.richardknightuk.com", domain: "richardknightuk.com",
    shot: "richardknightuk", drift: "light", sector: "Wealth advice",
    line: "A 100-page website for a British wealth advisor who works with expats in Thailand.",
    pillars: ["build", "discover"],
    job: "Pensions, tax and wills get harder when you move abroad. People arrive with one worry and want to know who they're dealing with before they book.",
    part: ["Design and build", "Every page's structure", "SEO and AEO", "Online booking"],
    how: "One page for each question people ask, all leading to the same two-meeting offer. Calculators let someone test their own numbers before they talk to anyone.",
    there: ["15 areas of advice, a page each", "Seven calculators, no sign-up", "A page for each city covered", "A calendar to book a call"],
    inside: [{ src: "/work/richardknightuk-2.webp", say: "A calculator that shows how long a pension could last" }, { src: "/work/richardknightuk-3.webp", say: "One page for one question" }],
  },
  {
    name: "Private Clubs", short: "Private Clubs", slug: "private-clubs",
    url: "https://www.theprivateclubs.com", domain: "theprivateclubs.com", own: true,
    shot: "theprivateclubs", sector: "Directory",
    line: "A directory of private clubs, with profiles, maps, rankings and an AI assistant.",
    pillars: ["build", "discover", "grow"],
    job: "Clubs don't say much about themselves in public. Someone choosing one needs to compare them in one place, and ask a question in plain words.",
    part: ["Product and design", "Build", "Data and rankings", "AI assistant"],
    how: "Every club has the same facts in the same order, so people, Google and the assistant all read from one source.",
    there: ["Club profiles", "Maps", "Rankings", "An assistant that answers from the directory"],
  },
  {
    name: "CreatorBrands", short: "CreatorBrands", slug: "creatorbrands",
    url: "https://creatorbrands.xyz", domain: "creatorbrands.xyz", own: true,
    shot: "creator-brands", drift: "cards", sector: "Platform",
    line: "The platform for creator brands: launch one, find people to grow it and see what it could sell for.",
    pillars: ["build", "discover"],
    job: "Brands started by creators are news for a day, then hard to look up. Founders also need help, and a fair idea of what they've built is worth.",
    part: ["Product and design", "Build", "Rankings and voting", "SEO and AEO"],
    how: "It opens with one box: type your brand's website and get a price range. Launches every Monday give people a reason to return, and every brand keeps a page that search can find.",
    there: ["A valuation tool", "Launches every Monday, with voting", "Rankings by valuation", "Jobs, experts, agencies and investors"],
    inside: [{ src: "/work/creator-brands-2.webp", say: "Every brand ranked, with estimates marked as estimates" }, { src: "/work/creator-brands-3.webp", say: "A price range from a website address, and how it's worked out" }],
  },
];

// Not live yet: shown by name, with no link.
export const comingSoon = ["CRUSHD Golf"];

// Under the headline. The 24 hours are for the homepage draft, counted from the first payment.
export const promise = "Homepage draft in 24 hours";

// The website, line by line, on /services, /pricing and before paying.
export const websiteIncludes = [
  "Up to 5 pages",
  "Custom design",
  "Every word written for you",
  "SEO and AEO",
  "Google Business Profile setup",
  "One form, booking tool or CRM connected",
  "Two rounds of changes",
  "Yours to keep",
];

// What the two search services add for a business that already has a website. A new website comes with both.
export const seoIncludes = ["Up to 10 pages checked and put right", "Titles, headings and descriptions rewritten", "Facts marked up so machines can read them", "Links, sitemap and speed problems fixed or listed", "Answers to the questions customers ask", "A short list of what to do next"];
export const profileIncludes = ["Your listing claimed or cleaned up", "Categories, services, areas and hours", "Photos chosen and added", "A link and a printable code for reviews", "Matched to the facts on your website"];

export const automationIncludes = ["One job, start to finish", "Connected to up to two of your tools", "Tested with you before it goes live", "30 days of fixes", "Yours to keep"];

export const automationJobs: { title: string; line: string; logos: LogoId[] }[] = [
  { title: "Answer calls", line: "Every call answered, and booked in.", logos: ["googlecalendar", "calendly", "jobber"] },
  { title: "Send estimates", line: "Written, sent and followed up.", logos: ["jobber", "quickbooks"] },
  { title: "Chase invoices", line: "Reminders go out until they're paid.", logos: ["quickbooks", "stripe", "square"] },
  { title: "Reply on your site", line: "Questions answered, day and night.", logos: ["chatgpt", "claude", "gemini"] },
  { title: "Follow up", line: "Nobody who asks gets forgotten.", logos: ["whatsapp", "mailchimp", "zapier"] },
  { title: "Report", line: "The numbers you need, every week.", logos: ["googleanalytics", "googleads", "quickbooks"] },
];

// The retainer, with its edges. Shown in full on /pricing.
export const retainerIncludes = ["Websites, search and automation", "One request at a time", "Most done in about two business days", "As many requests as you like, in order", "Yours to keep, even if you cancel", "Cancel anytime"];
export const retainerRules: { q: string; a: string }[] = [
  { q: "What's one request?", a: "One thing you could check off. A landing page, a set of ads, ten pages put right for search, one step of an automation." },
  { q: "And a big job?", a: "A whole website or a full automation is split into steps. Each step is a request, and you see each one as it's done." },
  { q: "How fast?", a: "Most requests take about two business days. If one needs longer, I say so before I start it." },
  { q: "What's not in it?", a: "Ad spend, paid tools, photo shoots, printing and round-the-clock cover. Tools and ads go on your own card, with no markup." },
  { q: "Who can I ask?", a: "Me, by email or WhatsApp, on business days. The person who answers is the person who does the work." },
  { q: "How do I stop?", a: "Log in or email me before the next payment. You keep everything made so far." },
];

// The three things sold here, side by side and equal: on the homepage, on /services, and each with a page of its own.
export type PillarText = { id: Pillar; title: string; plain: string; what: string; href: string; more: string; problem: string; answer: string; gets: string[]; sells: ServiceId[]; start: { href: string; label: string } };
export const pillars: PillarText[] = [
  {
    id: "build", title: pillarNames.build, plain: "Websites", what: "Websites and digital products", href: "/services", more: "See what a website does",
    problem: "Your business has grown up. Your website hasn't.",
    answer: "I design it, write it and build it, so people understand you in seconds and know what to do next.",
    gets: ["Up to 5 pages, designed for your business", "Every word written for you", "Your booking, payment or CRM tool connected", "Set up for Google, Maps and AI"],
    sells: ["website", "rush", "hosting"], start: { href: "/start?pick=website", label: "Build my website" },
  },
  {
    id: "discover", title: pillarNames.discover, plain: "Search", what: "SEO, AEO and Google Business Profile", href: "/search", more: "See search",
    problem: "People are asking for what you sell. They're being shown someone else.",
    answer: "I put your site, your listing and your facts in order, so Google and AI assistants can read them and quote them.",
    gets: ["Up to 10 pages put right", "The questions your customers ask, answered", "Your listing on Google Maps", "The same facts everywhere"],
    sells: ["seo", "profile"], start: { href: "/start?pick=seo", label: "Get my site found" },
  },
  {
    id: "grow", title: pillarNames.grow, plain: "AI automation", what: "AI automation", href: "/ai", more: "See AI automation",
    problem: "You do the same small jobs every day, and they eat the week.",
    answer: "I hand one of them to AI, from start to finish, inside the tools you already use. You keep the last word.",
    gets: ["One job, start to finish", "Up to two of your tools connected", "Your yes before anything important", "30 days of fixes"],
    sells: ["automation"], start: { href: "/ai#book", label: "Book a 15-minute call" },
  },
];

// What happens if it isn't right. Shown before anyone pays.
export const refunds = {
  website: "Full refund until I start work. After that, the first half stays paid.",
  rush: `If I miss the 24 hours, you get the price of the rush back.`,
  retainer: "Full refund in the first week if I haven't delivered anything.",
  other: "Full refund until I start work.",
};

export const faqsIn = (currency: Currency) => [
  { id: "get", q: `What do I get with a website from ${price(quoted.website)}?`, a: "Up to 5 pages, designed, written and built. They come set up for Google and AI, with your Google Business Profile and one form, booking tool or CRM connected. If you need more pages, you get a fixed price first." },
  { id: "pay", q: "When do I pay?", a: `A website is half to start and half when it's completed. The 24-hour rush is paid in full at the start. Prices are in ${currencyName[currency]}, with card fees included.` },
  { id: "time", q: "How long does a website take?", a: "You see a homepage draft within 24 hours of paying the first half. Then I give you a launch date, based on your pages and how quickly you reply." },
  { id: "rush", q: "What does the rush change?", a: `Everyone gets a homepage draft in 24 hours. From ${price(quoted.rush)} more, you get a first version of every page in 24 hours. The clock starts once you've paid and finished your brief. ${refunds.rush}` },
  { id: "hosting", q: "Do I need your hosting?", a: `No. You can host it yourself. Or I do it from ${price(quoted.care)} a month from launch, with updates, fixes and a monthly report. Cancel anytime.` },
  { id: "aeo", q: "What's the difference between SEO and AEO?", a: "SEO helps your pages show up in a list of search results. AEO, answer engine optimization, helps AI assistants understand your business well enough to mention it in an answer. They share most of the same work: clear pages, consistent facts and a site machines can read." },
  { id: "promise", q: "Can you guarantee the top spot on Google?", a: "No, and nobody can. The same goes for being recommended by ChatGPT. I can make your business easy to find, read and quote, which is the part you control." },
  { id: "already", q: "I'm buying a website. Do I need SEO too?", a: "No. A new website comes with the search setup and your Google Business Profile. The separate services are for businesses keeping the site they have." },
  { id: "when", q: "When will I see a difference?", a: "Fixes can be read within days, but rankings usually move over weeks or months. It depends on your competition and your area. I'll tell you what changed, not what I hope will happen." },
  { id: "own", q: "Do I own everything?", a: "Yes. The website, the words and the automation are yours, even if you stop working with me." },
  { id: "refund", q: "Can I get a refund, or cancel?", a: `${refunds.website} You can cancel hosting or the retainer anytime, by logging in or emailing me.` },
  { id: "existing", q: "I already have a website. Can you help?", a: `Yes. I can redesign it, or keep it and put up to 10 pages right for Google and AI, from ${price(quoted.seoSetup)}.` },
  { id: "automation", q: "How is an automation priced?", a: `From ${price(quoted.automation)} for one job. We talk for 15 minutes, then I send a fixed price and a link to pay.` },
  { id: "automation-own", q: "Do I own the automation?", a: "Yes. If it uses a paid tool, I tell you the cost before you buy." },
  { id: "automation-wrong", q: "What if the AI gets it wrong?", a: "You decide what it may do alone. Anything that costs money or can't be undone waits for your yes, and it hands over to a person when it isn't sure." },
  { id: "automation-refund", q: "What if I change my mind?", a: refunds.other },
  { id: "data", q: "Where does my data go?", a: "Only to the tools you agree to. I list them, and what each one sees, before anything is connected." },
  { id: "retainer", q: "What can I ask for on the retainer?", a: "Anything across websites, search and automation. Send as many requests as you like. I do one at a time, most in about two business days." },
  { id: "who", q: "Who does the work?", a: "Chris Knight. The same person answers your first message, designs it, builds it and looks after it." },
  { id: "where", q: "Where do you work?", a: "With businesses in the US, UK and Canada, online. Prices are in US dollars everywhere." },
];

// Five questions at most on a page: the ones that decide it there. Everything a buyer must know is also by the price or in the order.
const asked = {
  home: ["get", "pay", "time"],
  services: ["get", "time", "hosting", "existing", "own"],
  search: ["aeo", "promise", "already", "when", "existing"],
  pricing: ["pay", "already", "rush", "refund", "own"],
  ai: ["automation", "automation-wrong", "data", "automation-own", "automation-refund"],
};
export const faqsOn = (page: keyof typeof asked, currency: Currency) => asked[page].map((id) => faqsIn(currency).find((f) => f.id === id)!);

// The brief, filled in after paying for a website. `label` is what Chris reads.
export type BriefField = { name: string; label: string; ask: string; hint?: string; options?: string[]; long?: boolean; optional?: boolean };
export const briefFields: BriefField[] = [
  { name: "business", label: "Business", ask: "What's your business called?" },
  { name: "does", label: "What it does", ask: "What do you do, and where?", hint: "Like: emergency plumbing in Austin, Texas.", long: true },
  { name: "goal", label: "Visitors should", ask: "What should visitors do?", options: ["Call me", "Book a time", "Ask for a price", "Buy online", "Something else"] },
  { name: "pages", label: "Pages", ask: "Which pages do you need?", hint: "Up to 5. Like: Home, Services, About, Reviews, Contact." },
  { name: "likes", label: "Likes", ask: "Which websites do you like?", hint: "One or two links, and what you like about them.", long: true, optional: true },
  { name: "site", label: "Current website", ask: "Your website now", hint: "If you have one.", optional: true },
  { name: "profile", label: "Google Business Profile", ask: "Your Google Business Profile", hint: "A link, or your business name as it shows on Google Maps.", optional: true },
  { name: "tool", label: "Tool to connect", ask: "A booking tool or CRM to connect", hint: "Just the name. Never send passwords here.", optional: true },
  { name: "files", label: "Logo and photos", ask: "A link to your logo and photos", hint: "Google Drive or Dropbox. Or email them to me.", optional: true },
  { name: "more", label: "Anything else", ask: "Anything else I should know?", long: true, optional: true },
];
