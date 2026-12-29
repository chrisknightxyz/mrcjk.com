// All copy, prices and contact details for the site live here.
// Edit this file to change what the pages say; the layout reads from it.

export const site = {
  name: "Chris Knight",
  url: "https://www.mrcjk.com",
  email: "chris@mrcjk.com",
  serves: "United States",
};

// The other ways to reach Chris, offered beside the form and when it can't send.
export const contact = {
  // WhatsApp number in international format, digits only, e.g. "447700900123".
  whatsapp: "14244662230",
  // Cal.com booking link, e.g. "https://cal.com/mrcjk/intro".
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
  website: 1299,
  care: 129,
  seoSetup: 950,
  profile: 399,
  searchGrowth: 750,
  aiPlan: 1500,
  automation: 2500,
  automationMonthly: 300,
  receptionist: 500,
  receptionistMonthly: 199,
  ai: 7500,
  aiMonthly: 750,
  growMonthly: 799,
};
const $ = (n: number) => `$${n.toLocaleString("en-US")}`;

export type Plan = {
  id: string;
  name: string;
  price: number | null;
  prefix: string;
  period: string;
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
    period: `then ${$(quoted.care)} a month`,
    blurb: "Built to be found on Google and ChatGPT.",
    features: ["Up to 5 pages", "Custom design", "Copywriting", "SEO and AEO", "Contact form and click-to-call", "One booking or payment link", "Hosting and maintenance"],
    cta: "Choose Website",
    note: "Half on approval, half at launch",
    need: "New website",
    href: "/start?services=Website%20build%7CHosting%20and%20maintenance&bundle=website",
  },
  {
    id: "care",
    name: "Hosting and maintenance",
    price: quoted.care,
    prefix: "",
    period: "a month",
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
    period: `then ${$(quoted.aiMonthly)} a month`,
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
    period: "one-off",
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
    period: `then ${$(quoted.automationMonthly)} a month`,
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
    period: `then ${$(quoted.receptionistMonthly)} a month`,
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
    period: `then ${$(quoted.growMonthly)} a month`,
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
  perplexity: { name: "Perplexity", src: "/logos/perplexity.svg", mono: true },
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
  // Starts with a request, never paid online first: a "from" price isn't final until it's agreed.
  request?: boolean;
  // Paid half upfront and half when completed (lib/basket.ts).
  halves?: boolean;
  // Bought with a website, its monthly payments start once the site is live. On its own it starts with a request.
  whenLive?: boolean;
};

export const services: Service[] = [
  { title: "Website build", body: "Up to 5 pages. SEO and AEO included", category: "Website and hosting", logos: ["figma", "google"], once: quoted.website, from: true, halves: true },
  { title: "Hosting and maintenance", body: "Hosting, updates, fixes and a monthly report", category: "Website and hosting", logos: ["vercel", "google"], monthly: quoted.care, request: true, whenLive: true },
  { title: "AEO and SEO setup", body: "For the site you already have. Up to 10 pages", category: "Search", logos: aiAssistants, once: quoted.seoSetup },
  { title: "Google Business Profile setup", body: "Details, photos, hours and a review link", category: "Search", logos: ["google", "googlemaps"], once: quoted.profile },
  { title: "AI visibility check", body: "What AI says about you. Credited toward setup", category: "Search", logos: aiAssistants, once: 299 },
  { title: "Search growth", body: "Monthly work on Google, Maps, AI and reviews", category: "Search", logos: ["google", "googlemaps", "chatgpt"], monthly: quoted.searchGrowth, request: true },
  { title: "AI plan", body: "Where AI saves you time. Credited toward a build", category: "AI and automation", logos: ["chatgpt", "claude", "gemini"], once: quoted.aiPlan },
  { title: "One automation", body: "Estimates, invoices, follow-ups, filing or reports", category: "AI and automation", logos: ["zapier", "googlecalendar", "stripe"], once: quoted.automation, monthly: quoted.automationMonthly, from: true, request: true },
  { title: "AI receptionist", body: "Answers calls and books, 24/7", category: "AI and automation", logos: ["chatgpt", "whatsapp", "googlecalendar"], once: quoted.receptionist, monthly: quoted.receptionistMonthly, request: true },
  { title: "AI transformation", body: "Up to 3 jobs automated, plus assistants and training", category: "AI and automation", logos: ["chatgpt", "claude", "gemini", "grok"], once: quoted.ai, monthly: quoted.aiMonthly, from: true, request: true },
  { title: "AI training", body: "Half a day, up to 10 people", category: "AI and automation", logos: ["chatgpt", "claude", "gemini"], once: 1250 },
  { title: "Website chat", body: "Answers visitors and books calls", category: "AI and automation", logos: ["chatgpt", "claude", "googlecalendar"], once: 600, monthly: 99, request: true },
  { title: "Ads", body: "Google, Meta or ChatGPT. Per platform, plus ad spend", category: "Extras", logos: ["googleads", "meta", "chatgpt"], once: 500, monthly: 600, request: true },
  { title: "Branding", body: "Logo, colors and tone of voice", category: "Extras", logos: ["figma"], once: 950, from: true, request: true },
  { title: "Shopify store", body: "Storefront, products and checkout", category: "Extras", logos: ["shopify"], once: 3500, from: true, request: true },
  { title: "Connect a tool", body: "One booking, payment or ordering tool", category: "Extras", logos: ["fresha", "square", "ubereats"], once: 349 },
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

// A link-safe id for a service, used in basket links such as /services?add=ai-plan,connect-a-tool.
export const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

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
  { sector: "Stores", tools: [t.shopify, t.squareOnline, t.wix, t.woocommerce] },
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

// More work and press, listed under the case studies. Titles come from each link.
export const portfolio: { title: string; kind: string; source: string; url: string; logo: string; pad?: boolean; mono?: boolean }[] = [
  {
    title: "Creator economy startup Superjoi raises $2.5 million",
    kind: "Press",
    source: "Business Insider · 2022",
    logo: "/press/businessinsider.png",
    url: "https://www.businessinsider.com/exclusive-creator-economy-startup-superjoi-raises-25-million-2022-4",
  },
  {
    title: "Manchester City and Fantom",
    kind: "Press",
    source: "The Guardian · 2018",
    logo: "/press/theguardian.png",
    url: "https://www.theguardian.com/sport/2018/aug/19/manchester-city-fantom",
  },
  {
    title: "Pepsi Max among first UK brands to embrace Snapchat Sponsored Lenses",
    kind: "Press",
    source: "The Drum",
    logo: "/press/thedrum.png",
    url: "https://www.thedrum.com/news/pepsi-max-among-first-uk-brands-embrace-snapchat-sponsored-lenses-chelfie-valentines",
  },
  { title: "Google", kind: "Case study", source: "Forever Beta", url: "https://forever-beta.com/case-study/google/", logo: "/logos/google.svg", pad: true },
];

export const caseStudies = [
  {
    name: "Private Clubs",
    url: "https://www.theprivateclubs.com",
    domain: "theprivateclubs.com",
    own: true,
    image: "/work/theprivateclubs.jpg",
    variant: "forest",
    sector: "Membership directory",
    summary: "A directory of private clubs across the US and beyond.",
    built: ["Design and build", "Maps and rankings", "AI assistant"],
  },
  {
    name: "The London Grooming Company",
    url: "https://www.londongrooming.com",
    domain: "londongrooming.com",
    image: "/work/londongrooming.jpg",
    variant: "dusk",
    sector: "Online store",
    summary: "A men's grooming brand and online store.",
    built: ["Design"],
  },
  {
    name: "CreatorBrands",
    url: "https://creatorbrands.xyz",
    domain: "creatorbrands.xyz",
    own: true,
    image: "/work/creatorbrands.jpg",
    variant: "ember",
    sector: "Creator brand directory",
    summary: "A ranked directory of creator-led brands.",
    built: ["Design and build", "Brand rankings", "Community", "SEO and AEO"],
  },
  {
    name: "Richard Knight, ACSI",
    url: "https://www.richardknightuk.com",
    domain: "richardknightuk.com",
    image: "/work/richardknightuk.jpg",
    variant: "dusk",
    sector: "Private wealth advice",
    summary: "A wealth advisor for expats in Thailand.",
    built: ["Design and build", "100+ pages", "Online booking", "SEO and AEO"],
  },
] as const;

// How I work: seven steps, from first message to monthly care. Titles stay on one line.
export const steps = [
  { title: "Send your request", body: "Two minutes. No call needed." },
  { title: "Draft in 24 hours", body: "Your homepage, designed and written." },
  { title: "Approve and pay half", body: "I finish the rest." },
  { title: "Connect your tools", body: "Booking, payments, forms and reviews." },
  { title: "Optimize for Google and AI", body: "Speed, SEO and AEO, page by page." },
  { title: "Go live", body: "Pay the second half. Your site goes live." },
  { title: "Looked after, monthly", body: "Hosting, updates and fixes. Cancel anytime." },
];

export const audiences = [
  "Home services",
  "Dentists and medical",
  "Law firms",
  "Salons and med spas",
  "Restaurants",
  "Real estate",
  "Gyms and studios",
  "Stores",
];

// Questions about the extra services; the homepage leaves these to /services.
export const servicesFaq = (q: string) => /other services|ad spend|ad accounts|ChatGPT Ads|package|automations/.test(q);

export const faqs = [
  {
    q: `What do I get for ${$(quoted.website)}?`,
    a: "Up to 5 pages, designed, written and optimized for Google and AI. Need more? You'll get a fixed price before you pay.",
  },
  {
    q: `What does ${$(quoted.care)} a month cover?`,
    a: "Hosting, security updates, fixes and a monthly report. It starts at launch. Cancel anytime.",
  },
  {
    q: "When do I pay?",
    a: "Half when you approve your homepage draft. Half before launch. For other services, once we agree on the price.",
  },
  {
    q: "How long does it take?",
    a: "Your homepage draft takes 24 hours. Approve it and you'll get a launch date.",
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
    a: `Yes. I can redesign it, or optimize it for Google and AI for ${$(quoted.seoSetup)}.`,
  },
  {
    q: "How are the other services priced?",
    a: "In US dollars, on the services page. If a price says “from”, I confirm it before starting.",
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

export const questions: Question[] = [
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
    options: [...bookingTools.map((b) => b.sector), "Something else"],
  },
  {
    id: "budget",
    label: "Budget",
    title: "What do you want to spend to start?",
    hint: "In US dollars. Monthly costs are separate.",
    options: ["Under $2,000", "$2,000 to $7,500", "More than $7,500", "Not sure yet"],
  },
  {
    id: "timing",
    label: "Start",
    title: "When would you like to start?",
    options: ["As soon as possible", "In the next month", "In the next few months", "Just exploring"],
  },
];
