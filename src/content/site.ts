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

// Every price on the site, in US dollars. Card fees are inside them.
export const quoted = {
  website: 1495,
  rush: 299,
  care: 99,
  seoSetup: 1005,
  profile: 425,
  automation: 1495,
  retainer: 2995,
};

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
  { id: "website", title: "Website", line: "Up to 5 pages, designed and written. SEO and AEO included.", category: "Website and hosting", logos: designTools, once: quoted.website, from: true, half: true },
  { id: "rush", title: "24-hour rush", line: "A first version of every page in 24 hours. One client a day.", category: "Website and hosting", logos: [], once: quoted.rush, add: true },
  { id: "hosting", title: "Hosting and maintenance", line: "Hosting, updates, fixes and a monthly report, from launch.", category: "Website and hosting", logos: ["vercel", "googleanalytics"], monthly: quoted.care, add: true },
  { id: "seo", title: "SEO and AEO", line: "For the site you already have. Up to 10 pages.", category: "Search", logos: ["google", ...discoveredBy], once: quoted.seoSetup },
  { id: "profile", title: "Google Business Profile", line: "Set up for Maps, with photos, hours and a review link.", category: "Search", logos: ["google", "googlemaps"], once: quoted.profile },
  { id: "automation", title: "AI automation", line: "One job done for you: calls, estimates, invoices or follow-ups.", category: "AI and automation", logos: ["chatgpt", "claude", "googlecalendar", "whatsapp", "zapier", "stripe"], once: quoted.automation, from: true, call: true },
  { id: "retainer", title: "Monthly retainer", line: "Any service, one request at a time.", category: "Monthly", logos: ["figma", "shopify", "google", "googleads", "instagram", "chatgpt"], monthly: quoted.retainer },
];

// A website already comes with these, so they're never charged on top of one.
export const inWebsite: ServiceId[] = ["seo", "profile"];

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

// The website, line by line, on /pricing and before paying.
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

export const automationIncludes = ["One job, start to finish", "Connected to up to two of your tools", "Tested with you before it goes live", "30 days of fixes", "Yours to keep"];
export const automationJobs: { title: string; line: string; logos: LogoId[] }[] = [
  { title: "Answer calls", line: "Every call answered, and booked in.", logos: ["googlecalendar", "calendly", "jobber"] },
  { title: "Send estimates", line: "Written, sent and followed up.", logos: ["jobber", "quickbooks"] },
  { title: "Chase invoices", line: "Reminders go out until they're paid.", logos: ["quickbooks", "stripe", "square"] },
  { title: "Reply on your site", line: "Questions answered, day and night.", logos: ["chatgpt", "claude", "gemini"] },
  { title: "Follow up", line: "Nobody who asks gets forgotten.", logos: ["whatsapp", "mailchimp", "zapier"] },
  { title: "Report", line: "The numbers you need, every week.", logos: ["googleanalytics", "googleads", "quickbooks"] },
];

export const retainerIncludes = ["Any service on this site", "One request at a time", "Most done in about two business days", "As many requests as you like, in order", "Yours to keep, even if you cancel", "Cancel anytime"];

// What happens if it isn't right. Shown before anyone pays.
export const refunds = {
  website: "Full refund until I start work. After that, the first half stays paid.",
  rush: `If I miss the 24 hours, you get the ${price(quoted.rush)} back.`,
  retainer: "Full refund in the first week if I haven't delivered anything.",
  other: "Full refund until I start work.",
};

// The same steps with a picture each, including the tools that get connected.
export const picturedSteps = [
  { title: "Order your website", line: `Pay half to start. ${price(quoted.website / 2)} for a 5-page site` },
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

export const faqsIn = (currency: Currency) => [
  {
    id: "get",
    q: `What do I get for ${price(quoted.website)}?`,
    a: "Up to 5 pages, designed, written and set up for Google and AI, plus your Google Business Profile and one form, booking tool or CRM connected. Need more? You'll get a fixed price for the extra pages first.",
  },
  {
    id: "pay",
    q: "When do I pay?",
    a: `Half to start and half when it's completed. The 24-hour rush is paid in full at the start. Prices are in ${currencyName[currency]}, with card fees included.`,
  },
  {
    id: "time",
    q: "How long does it take?",
    a: "You get a homepage draft within 24 hours of paying the first half. Then I give you a launch date.",
  },
  {
    id: "rush",
    q: "What's the 24-hour rush?",
    a: `For ${price(quoted.rush)} more, you get a first version of every page in 24 hours, not just the homepage. The clock starts once you've paid and finished your brief. I take one a day. ${refunds.rush}`,
  },
  {
    id: "hosting",
    q: "Do I need your hosting?",
    a: `No. You can host it yourself. Or I host it for ${price(quoted.care)} a month from launch, with updates, fixes and a monthly report. Cancel anytime.`,
  },
  {
    id: "aeo",
    q: "What's AEO?",
    a: "Answer engine optimization. It helps ChatGPT, Gemini and other AI assistants understand your business, so they can suggest it. SEO does the same for Google.",
  },
  {
    id: "promise",
    q: "Can you guarantee ChatGPT will recommend me?",
    a: "No. Nobody can. I make your business easy for AI to find, read and quote.",
  },
  {
    id: "own",
    q: "Do I own my website?",
    a: "Yes. All of it.",
  },
  {
    id: "refund",
    q: "Can I get a refund, or cancel?",
    a: `${refunds.website} Cancel hosting or the retainer anytime, by logging in or emailing me.`,
  },
  {
    id: "existing",
    q: "I already have a website. Can you help?",
    a: `Yes. I can redesign it, or set it up for Google and AI for ${price(quoted.seoSetup)}.`,
  },
  {
    id: "automation",
    q: "How is an automation priced?",
    a: `From ${price(quoted.automation)} for one job. We talk for 15 minutes, then I send a fixed price and a link to pay.`,
  },
  {
    id: "automation-own",
    q: "Do I own the automation?",
    a: "Yes. If it uses a paid tool, I'll tell you the cost before you buy.",
  },
  {
    id: "automation-refund",
    q: "What if I change my mind?",
    a: refunds.other,
  },
  {
    id: "retainer",
    q: "What can I ask for on the retainer?",
    a: "Any service on this site. Send as many requests as you like. I do one at a time, most in about two business days.",
  },
  {
    id: "cancel",
    q: "How do I cancel the retainer?",
    a: "Log in or email me, any time before the next payment. You keep everything made so far.",
  },
  {
    id: "ads",
    q: "Where does my ad spend go?",
    a: "Straight to Google, Meta or OpenAI, on your card. No markup.",
  },
];

// Five questions at most on a page: the ones that decide it there. Everything a buyer must know is also by the price or in the order.
const asked = {
  home: ["get", "pay", "time", "own", "refund"],
  pricing: ["pay", "time", "own", "retainer", "refund"],
  services: ["existing", "hosting", "automation", "retainer", "refund"],
  ai: ["automation", "automation-own", "automation-refund"],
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
