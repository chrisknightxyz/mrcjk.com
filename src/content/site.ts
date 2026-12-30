import { currencyName, price, type Currency } from "@/lib/currency";

// All copy, prices and contact details for the site live here.
// Edit this file to change what the pages say; the layout reads from it.

export const site = {
  name: "Chris Knight",
  url: "https://www.mrcjk.com",
  email: "chris@mrcjk.com",
  serves: ["United States", "United Kingdom", "Canada"],
  role: "AI product engineer",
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

export const projects = [
  { name: "HackHouse", url: "https://www.hackhouse.xyz" },
  { name: "CreatorBrands", url: "https://creatorbrands.xyz" },
  { name: "Private Clubs", url: "https://www.theprivateclubs.com" },
];

export const mailto = (subject: string, body = "") =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

// The prices that sentences on the site quote. Every other price is on its service or bundle below.
export const quoted = {
  website: 1495,
  care: 135,
  seoSetup: 1005,
  profile: 425,
  searchGrowth: 799,
  aiPlan: 1585,
  automation: 2639,
  automationMonthly: 319,
  receptionist: 535,
  receptionistMonthly: 215,
  ai: 7915,
  aiMonthly: 799,
  growMonthly: 849,
};

export type Plan = {
  id: string;
  name: string;
  price: number | null;
  prefix: string;
  blurb: string;
  features: string[];
  cta: string;
  // One line beside the button, at the foot of the card.
  note: string;
  // Preselects the matching answer in the start flow.
  need: string;
  // Where the button goes, when it isn't the start flow.
  href?: string;
  // The service the button ticks in the checklist before jumping to the request form.
  pick?: string;
};

export const plans: Plan[] = [
  {
    id: "build",
    name: "Website",
    price: quoted.website,
    prefix: "from",
    blurb: "Built to be found on Google and ChatGPT.",
    features: ["Up to 5 pages", "Custom design", "Copywriting", "SEO and AEO", "Contact form and click-to-call", "One booking or payment link", "Hosting and maintenance"],
    cta: "Choose Website",
    note: "Half now, half when it's completed",
    need: "New website",
    href: "/start?services=Website%20build%7CHosting%20and%20maintenance&bundle=website",
  },
  {
    id: "care",
    name: "Hosting and maintenance",
    price: quoted.care,
    prefix: "",
    blurb: "Hosting, updates and fixes.",
    features: ["Fast, secure hosting", "Updates and fixes", "Monthly report", "Cancel anytime"],
    cta: "Add hosting",
    note: "Starts at launch",
    need: "Hosting and maintenance",
    href: "/start?need=Hosting%20and%20maintenance",
  },
  {
    id: "ai",
    name: "AI transformation",
    price: quoted.ai,
    prefix: "from",
    blurb: "AI across your business.",
    features: ["A review of how you work", "Up to 3 jobs automated", "AI assistants", "Team training"],
    cta: "Book a call",
    note: "Price agreed first",
    need: "AI transformation",
    href: contact.calUrl,
  },
  {
    id: "aiplan",
    name: "AI plan",
    price: quoted.aiPlan,
    prefix: "",
    blurb: "Where AI will save you time and money.",
    features: ["A review of how you work", "What to do first", "Costs and timing", "Credited toward a build"],
    cta: "Add to basket",
    note: "No call needed",
    need: "AI transformation",
    href: "/services?add=ai-plan#services",
  },
  {
    id: "automation",
    name: "One automation",
    price: quoted.automation,
    prefix: "from",
    blurb: "One job, done for you.",
    features: ["Estimates, invoices or follow-ups", "Connected to your tools", "Checked every month", "Yours to keep"],
    cta: "Add to basket",
    note: "Price agreed first",
    need: "Automation",
    href: "/services?add=one-automation#services",
  },
  {
    id: "receptionist",
    name: "AI receptionist",
    price: quoted.receptionist,
    prefix: "",
    blurb: "Every call answered, 24/7.",
    features: ["Answers as your business", "Books appointments", "Texts back missed calls", "Monthly report"],
    cta: "Add to basket",
    note: "Cancel anytime",
    need: "Automation",
    href: "/services?add=ai-receptionist#services",
  },
  {
    id: "grow",
    name: "Launch and grow",
    price: quoted.website + quoted.profile,
    prefix: "from",
    blurb: "Your website, improved every month.",
    features: ["Everything in Website", "Google Business Profile", "Monthly SEO and AEO", "Review requests and replies", "Monthly report"],
    cta: "Choose Launch and grow",
    note: "Monthly plan starts at launch",
    need: "New website",
    href: "/start?services=Website%20build%7CGoogle%20Business%20Profile%20setup%7CHosting%20and%20maintenance%7CSearch%20growth&bundle=launch-and-grow",
  },
];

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

// The catalogue, grouped by category in this order, with every price on the site. The basket on
// /services adds these up and /api/checkout charges them, so this list is the one source of truth.
// once: one-off (or setup) in US dollars; monthly: per month, renewing until cancelled; from: the
// starting price for a standard job; call: scoped on a call, so it isn't sold online.
export type Service = {
  title: string;
  body: string;
  category: string;
  logos?: LogoId[];
  once?: number;
  monthly?: number;
  from?: boolean;
  call?: string;
  // Half is paid to start and half when it's completed.
  half?: boolean;
  // Starts with a request, never paid online first: hosting starts when the site is live, and a "from"
  // price isn't final until it's agreed. (The website is the exception: its first half is a set amount.)
  request?: boolean;
};

export const services: Service[] = [
  { title: "Website build", body: "Up to 5 pages. SEO and AEO included", category: "Website and hosting", logos: ["figma", "google"], once: quoted.website, from: true, half: true },
  { title: "Hosting and maintenance", body: "Hosting, updates, fixes and a monthly report", category: "Website and hosting", logos: ["vercel", "google"], monthly: quoted.care, request: true },
  { title: "AEO and SEO setup", body: "For the site you already have. Up to 10 pages", category: "Search", logos: aiAssistants, once: quoted.seoSetup },
  { title: "Google Business Profile setup", body: "Details, photos, hours and a review link", category: "Search", logos: ["google", "googlemaps"], once: quoted.profile },
  { title: "AI visibility check", body: "What AI says about you. Credited toward setup", category: "Search", logos: aiAssistants, once: 319 },
  { title: "Search growth", body: "Monthly work on Google, Maps, AI and reviews", category: "Search", logos: ["google", "googlemaps", "chatgpt"], monthly: quoted.searchGrowth, request: true },
  { title: "AI plan", body: "Where AI saves you time. Credited toward a build", category: "AI and automation", logos: ["chatgpt", "claude", "gemini"], once: quoted.aiPlan },
  { title: "One automation", body: "Estimates, invoices, follow-ups, filing or reports", category: "AI and automation", logos: ["zapier", "googlecalendar", "stripe"], once: quoted.automation, monthly: quoted.automationMonthly, from: true, request: true },
  { title: "AI receptionist", body: "Answers calls and books, 24/7", category: "AI and automation", logos: ["chatgpt", "whatsapp", "googlecalendar"], once: quoted.receptionist, monthly: quoted.receptionistMonthly, request: true },
  { title: "AI transformation", body: "Up to 3 jobs automated, plus assistants and training", category: "AI and automation", logos: ["chatgpt", "claude", "gemini", "grok"], once: quoted.ai, monthly: quoted.aiMonthly, from: true, request: true },
  { title: "AI training", body: "Half a day, up to 10 people", category: "AI and automation", logos: ["chatgpt", "claude", "gemini"], once: 1325 },
  { title: "Website chat", body: "Answers visitors and books calls", category: "AI and automation", logos: ["chatgpt", "claude", "googlecalendar"], once: 635, monthly: 109, request: true },
  { title: "Ads", body: "Google, Meta or ChatGPT. Per platform, plus ad spend", category: "Extras", logos: ["googleads", "meta", "chatgpt"], once: 535, monthly: 639, request: true },
  { title: "Branding", body: "Logo, colors and tone of voice", category: "Extras", logos: ["figma"], once: 1005, from: true, request: true },
  { title: "Shopify store", body: "Storefront, products and checkout", category: "Extras", logos: ["shopify"], once: 3695, from: true, request: true },
  { title: "Connect a tool", body: "One booking, payment or ordering tool", category: "Extras", logos: ["fresha", "square", "ubereats"], once: 375 },
];

// Packages: several services for less than their parts. Picking one ticks what it includes.
export type Bundle = { id: string; name: string; blurb: string; includes: string[]; once: number; monthly: number; call?: string };

export const bundles: Bundle[] = [
  {
    id: "website",
    name: "Website",
    blurb: "Up to 5 pages. SEO, AEO, hosting and maintenance included.",
    includes: ["Website build", "Hosting and maintenance"],
    once: quoted.website,
    monthly: quoted.care,
  },
  {
    id: "launch-and-grow",
    name: "Launch and grow",
    blurb: "The website, your Google Business Profile, and search work every month.",
    includes: ["Website build", "Google Business Profile setup", "Hosting and maintenance", "Search growth"],
    once: quoted.website + quoted.profile,
    monthly: quoted.growMonthly,
  },
];

// The short menu most people order from. Each row stands for services above, so its price always matches.
export const menu: { title: string; line: string; items: string[]; logos: LogoId[]; bundle?: string }[] = [
  { title: "Website", line: "Up to 5 pages, designed and written. SEO and AEO included.", items: ["Website build", "Hosting and maintenance"], logos: designTools, bundle: "website" },
  { title: "SEO and AEO", line: "Get your site found on Google and ChatGPT.", items: ["AEO and SEO setup"], logos: ["google", ...discoveredBy] },
  { title: "Google Business Profile", line: "Show up on Google Maps, with photos, hours and reviews.", items: ["Google Business Profile setup"], logos: ["google", "googlemaps"] },
  { title: "AI plan", line: "Where AI will save you time, and what to do first.", items: ["AI plan"], logos: ["chatgpt", "claude", "gemini"] },
  { title: "AI automation", line: "One job done for you: estimates, invoices or follow-ups.", items: ["One automation"], logos: ["zapier", "googlecalendar", "stripe"] },
  { title: "AI transformation", line: "Up to 3 jobs automated, assistants and team training.", items: ["AI transformation"], logos: ["chatgpt", "claude", "gemini", "grok"] },
];

// A link-safe id for a service, used in basket links such as /services?add=ai-plan,connect-a-tool.
export const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// The kinds of business I build for. Not a list of past clients.
export const categories = ["Ecommerce", "AI startups", "SaaS", "Beauty", "Health and wellness", "Dentists and medical", "Real estate", "Consulting", "Agencies", "Hospitality", "Restaurants", "Home services", "Law firms", "Gyms and studios"] as const;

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

// Brands Chris has worked with. `mono` marks are single-colour and invert in dark mode.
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

// Live websites, in the order they're shown, by kind of business. shot: the pictures of its opening screen in
// public/work. film: how many stills from the site's own film. drift: how the back moves, if not slowly closer.
export const caseStudies: { name: string; url: string; domain: string; own?: boolean; shot: string; film?: number; drift?: "wall" | "light"; type: string; sector: string; line: string; built: string[] }[] = [
  {
    name: "The London Grooming Company",
    url: "https://www.londongrooming.com",
    domain: "londongrooming.com",
    shot: "londongrooming",
    film: 4,
    type: "Ecommerce",
    sector: "Men's grooming store",
    line: "An online store for men's grooming products.",
    built: ["Design"],
  },
  {
    name: "HackHouse",
    url: "https://www.hackhouse.xyz",
    domain: "hackhouse.xyz",
    shot: "hackhouse",
    type: "Startups",
    sector: "Community for builders and backers",
    line: "A community site for builders and their backers.",
    built: ["Design"],
  },
  {
    name: "Richard Knight, ACSI",
    url: "https://www.richardknightuk.com",
    domain: "richardknightuk.com",
    shot: "richardknightuk",
    drift: "light",
    type: "Local and professional",
    sector: "Wealth advisor",
    line: "A website for a British wealth advisor who works with expats in Thailand.",
    built: ["Design and build", "100+ pages", "Online booking", "SEO and AEO"],
  },
  {
    name: "Private Clubs",
    url: "https://www.theprivateclubs.com",
    domain: "theprivateclubs.com",
    own: true,
    shot: "theprivateclubs",
    type: "Startups",
    sector: "Directory of private clubs",
    line: "A directory of private clubs, with profiles, maps and rankings.",
    built: ["Design and build", "Maps and rankings", "AI assistant"],
  },
  {
    name: "CreatorBrands",
    url: "https://creatorbrands.xyz",
    domain: "creatorbrands.xyz",
    own: true,
    shot: "creatorbrands",
    drift: "wall",
    type: "Startups",
    sector: "Directory of creator-led brands",
    line: "A directory of creator-led brands, ranked by performance.",
    built: ["Design and build", "Brand rankings", "Community", "SEO and AEO"],
  },
];

// Not live yet: shown by name, with no link.
export const comingSoon = ["CRUSHD Golf"];

// Under the headline. The 24 hours are for the homepage draft, counted from the first payment (`steps` says so).
export const promises = ["Homepage draft in 24 hours", "Fixed price", "One person, start to finish"];

// What comes with every website.
export const everyWebsite = ["Custom, not a template", "Built for every phone", "Loads fast", "Click-to-call and forms", "Yours to keep"];

// The same steps with a picture each, including the tools that get connected.
export const picturedSteps = [
  { title: "Send your request", line: `Pay half to start. ${price(quoted.website / 2)} for a 5-page site` },
  { title: "See your homepage", line: "Within 24 hours of paying" },
  { title: "Connect your tools", line: "Booking, payments and forms" },
  { title: "Launch", line: "Pay the other half when it's completed" },
];

// How a website is bought and built.
export const steps = [
  { art: "form", title: "Pay half to start", line: `${price(quoted.website / 2)} for a 5-page site` },
  { art: "draft", title: "See your homepage", line: "Within 24 hours of paying" },
  { art: "launch", title: "Launch", line: "Pay the other half when it's completed" },
];

// Questions about the extra services; the homepage leaves these to /services.
export const servicesFaq = (q: string) => /other services|ad spend|ad accounts|ChatGPT Ads|package|automations/.test(q);

export const faqsIn = (currency: Currency) => [
  {
    q: `What do I get for ${price(quoted.website)}?`,
    a: "Up to 5 pages, designed, written and optimized for Google and AI. Need more? You'll get a fixed price for the extra pages first.",
  },
  {
    q: `What does ${price(quoted.care)} a month cover?`,
    a: "Hosting, security updates, fixes and a monthly report. It starts at launch. Cancel anytime.",
  },
  {
    q: "When do I pay?",
    a: "For a website, half to start and half when it's completed. Services with a fixed price are paid when you order. If a price says “from”, we agree on it first.",
  },
  {
    q: "How long does it take?",
    a: "You get a homepage draft within 24 hours of paying the first half. Then I give you a launch date.",
  },
  {
    q: "What's AEO?",
    a: "Answer engine optimization. It helps ChatGPT, Gemini and other AI assistants understand your business, so they can suggest it. SEO does the same for Google.",
  },
  {
    q: "Can you guarantee ChatGPT will recommend me?",
    a: "No. Nobody can. I make your business easy for AI to find, read and quote.",
  },
  {
    q: "Do I own my website?",
    a: "Yes. All of it.",
  },
  {
    q: "I already have a website. Can you help?",
    a: `Yes. I can redesign it, or optimize it for Google and AI for ${price(quoted.seoSetup)}.`,
  },
  {
    q: "How are the other services priced?",
    a: `In ${currencyName[currency]}, on the services page. If a price says “from”, I confirm it before starting.`,
  },
  {
    q: "Where does my ad spend go?",
    a: "Straight to Google, Meta or OpenAI, on your card. No markup.",
  },
  {
    q: "Do I own my ad accounts?",
    a: "Yes. The accounts, audiences and data are yours.",
  },
  {
    q: "What are ChatGPT Ads?",
    a: "Labeled ads shown in ChatGPT, separate from its answers. They're new, so start small.",
  },
  {
    q: "Do I own the automations?",
    a: "Yes. If one uses a paid tool, I'll tell you the cost before you buy.",
  },
  {
    q: "What's in a package?",
    a: "Website includes hosting and maintenance. Launch and grow adds your Google Business Profile and monthly search work.",
  },
];

// The /start questions. Each answer goes with the request. Someone who arrives with services already
// picked skips what they want and their budget.
export type Question = {
  id: string;
  // Short label used in the WhatsApp message and call notes.
  label: string;
  title: string;
  hint?: string;
  options: string[];
  multi?: boolean;
};

// The two amounts the budget question asks about.
export const budgets: Record<Currency, [number, number]> = { usd: [2000, 7500] };

export const questionsIn = (currency: Currency): Question[] => [
  {
    id: "needs",
    label: "Looking for",
    title: "What can I help with?",
    hint: "Choose all that apply.",
    multi: true,
    options: ["New website", "Redesign my website", "SEO and AEO", "Google Business Profile", "AI transformation", "Automation", "Hosting and maintenance", "Something else"],
  },
  {
    id: "business",
    label: "Business",
    title: "What kind of business do you run?",
    options: [...categories, "Something else"],
  },
  {
    id: "budget",
    label: "Budget",
    title: "What do you want to spend to start?",
    hint: `In ${currencyName[currency]}. Monthly costs are separate.`,
    options: budgetOptions(budgets[currency].map((n) => price(n))),
  },
  {
    id: "timing",
    label: "Start",
    title: "When would you like to start?",
    options: ["As soon as possible", "In the next month", "In the next few months", "Just exploring"],
  },
];
const budgetOptions = ([low, high]: string[]) => [`Under ${low}`, `${low} to ${high}`, `More than ${high}`, "Not sure yet"];
export const questions = questionsIn("usd");
