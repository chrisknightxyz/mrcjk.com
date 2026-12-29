// All copy, prices and contact details for the site live here.
// Edit this file to change what the pages say; the layout reads from it.

export const site = {
  name: "Chris Knight",
  url: "https://www.mrcjk.com",
  email: "chris@mrcjk.com",
  serves: "Worldwide",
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
  website: 1950,
  website10: 3500,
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
  launch: 2900,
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
    prefix: "",
    period: "one-off",
    blurb: "A custom website that turns visitors into calls, bookings and enquiries.",
    features: [
      "Homepage draft in 24 hours",
      `Up to 5 pages, or up to 10 for ${$(quoted.website10)}`,
      "Custom design, not a template",
      "Every word written for you",
      "Contact form and click-to-call",
      "One booking or payment link",
      "Yours to keep",
    ],
    cta: "Choose Website",
    note: "Half on approving the draft, half before launch",
    need: "New website",
    href: "/start?need=New%20website",
  },
  {
    id: "care",
    name: "Hosting and care",
    price: quoted.care,
    prefix: "",
    period: "a month",
    blurb: "Everything that keeps your site online, safe and working. Handled for you.",
    features: [
      "Fast, secure hosting",
      "Secure padlock (https)",
      "Updates and fixes",
      "Monthly results report",
      "Cancel any time",
    ],
    cta: "Add hosting",
    note: "Starts when your site goes live",
    need: "Hosting and care",
    href: "/start?need=Hosting%20and%20care",
  },
  {
    id: "ai",
    name: "AI transformation",
    price: quoted.ai,
    prefix: "from",
    period: `then ${$(quoted.aiMonthly)} a month`,
    blurb: "I add AI to how your business runs, so you and your team get more done and save money.",
    features: ["A review of how you work", "Up to 3 jobs automated", "AI assistants for your team", "Training for your team", "Looked after every month"],
    cta: "Book a call",
    note: "Price agreed before any work starts",
    need: "AI transformation",
    href: contact.calUrl,
  },
  {
    id: "aiplan",
    name: "AI plan",
    price: quoted.aiPlan,
    prefix: "",
    period: "one-off",
    blurb: "A review of how your business runs, and a written plan for where AI saves you time and money.",
    features: ["How you work, reviewed", "Where AI pays, in order", "Costs and timings", "Taken off the price of a build"],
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
    blurb: "One job that eats your week, done for you: quotes, invoices, chasing, filing or reports.",
    features: ["One job, start to finish", "Connected to your tools", "Checked and fixed every month", "Yours, not rented back to you"],
    cta: "Add to basket",
    note: "Price agreed before any work starts",
    need: "Automation",
    href: "/services?add=one-automation#services",
  },
  {
    id: "receptionist",
    name: "AI receptionist",
    price: quoted.receptionist,
    prefix: "",
    period: `then ${$(quoted.receptionistMonthly)} a month`,
    blurb: "Answers every call as your business, 24/7, books into your calendar and texts back missed calls.",
    features: ["Answers as your business", "Books into your calendar", "Texts back missed calls", "Calls reviewed, with changes made", "Monthly report"],
    cta: "Add to basket",
    note: "Cancel any time",
    need: "Automation",
    href: "/services?add=ai-receptionist#services",
  },
  {
    id: "launch",
    name: "Launch",
    price: quoted.launch,
    prefix: "",
    period: "one-off",
    blurb: `A website that's set up to be found from day one. ${$(quoted.website + quoted.seoSetup + quoted.profile)} bought separately.`,
    features: [
      "Everything in Website",
      "AEO and SEO setup",
      "Google Business Profile setup",
      "Calls and forms tracked",
      "A written before and after",
    ],
    cta: "Choose Launch",
    note: "Half on approving the draft, half before launch",
    need: "New website",
    href: "/start?services=Website%20build%7CAEO%20and%20SEO%20setup%7CGoogle%20Business%20Profile%20setup&bundle=launch",
  },
  {
    id: "grow",
    name: "Launch and grow",
    price: quoted.launch,
    prefix: "",
    period: `then ${$(quoted.growMonthly)} a month`,
    blurb: `Launch, then looked after and improved every month. The monthly part is ${$(quoted.care + quoted.searchGrowth)} bought separately.`,
    features: [
      "Everything in Launch",
      "Hosting and care",
      "Monthly work on Google, Maps and AI search",
      "Reviews asked for and answered",
      "Monthly report",
    ],
    cta: "Choose Launch and grow",
    note: "Monthly part starts at launch. Cancel any time",
    need: "New website",
    href: "/start?services=Website%20build%7CAEO%20and%20SEO%20setup%7CGoogle%20Business%20Profile%20setup%7CHosting%20and%20care%7CSearch%20growth&bundle=launch-and-grow",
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
  sumup: { name: "SumUp", src: "/integrations/sumup.png" },
  deliveroo: { name: "Deliveroo", src: "/integrations/deliveroo.png" },
  ubereats: { name: "Uber Eats", src: "/integrations/ubereats.png" },
  justeat: { name: "Just Eat", src: "/integrations/just-eat.png" },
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
  // Starts with a request, never paid online first: the website is paid for in halves, on approving
  // the draft and before launch, hosting starts when the site is live, and a "from" price isn't final until it's agreed.
  request?: boolean;
};

export const services: Service[] = [
  { title: "Website build", body: `Up to 5 pages, with your homepage draft in 24 hours. Up to 10 pages is ${$(quoted.website10)}`, category: "Website and hosting", logos: ["figma", "google"], once: quoted.website, request: true },
  { title: "Hosting and care", body: "Hosting, updates, fixes and a monthly report", category: "Website and hosting", logos: ["vercel", "google"], monthly: quoted.care, request: true },
  { title: "AEO and SEO setup", body: "Up to 10 pages set up for Google and AI, with tracking and a written before and after", category: "Search", logos: aiAssistants, once: quoted.seoSetup },
  { title: "Google Business Profile setup", body: "Claimed or repaired: details, photos, hours and a review link", category: "Search", logos: ["google", "googlemaps"], once: quoted.profile },
  { title: "AI visibility check", body: "What AI assistants say about you, in writing; taken off the setup", category: "Search", logos: aiAssistants, once: 299 },
  { title: "Search growth", body: "Monthly work on Google, Maps, AI search and your reviews", category: "Search", logos: ["google", "googlemaps", "chatgpt"], monthly: quoted.searchGrowth, request: true },
  { title: "AI plan", body: "Where AI saves you time, in writing; taken off the price of a build", category: "AI and automation", logos: ["chatgpt", "claude", "gemini"], once: quoted.aiPlan },
  { title: "One automation", body: "One job done for you: quotes, invoices, chasing, filing or reports", category: "AI and automation", logos: ["zapier", "googlecalendar", "stripe"], once: quoted.automation, monthly: quoted.automationMonthly, from: true, request: true },
  { title: "AI receptionist", body: "Answers calls and books, 24/7, with calls reviewed every month", category: "AI and automation", logos: ["chatgpt", "whatsapp", "googlecalendar"], once: quoted.receptionist, monthly: quoted.receptionistMonthly, request: true },
  { title: "AI transformation", body: "Up to 3 jobs automated, assistants and training for your team", category: "AI and automation", logos: ["chatgpt", "claude", "gemini", "grok"], once: quoted.ai, monthly: quoted.aiMonthly, from: true, request: true },
  { title: "AI training", body: "Half a day with your team, for up to 10 people", category: "AI and automation", logos: ["chatgpt", "claude", "gemini"], once: 1250 },
  { title: "Website chat", body: "Answers visitors, qualifies them and books calls", category: "AI and automation", logos: ["chatgpt", "claude", "googlecalendar"], once: 600, monthly: 99, request: true },
  { title: "Ads", body: "Google, Meta or ChatGPT. Price per platform; spend paid to them", category: "Extras", logos: ["googleads", "meta", "chatgpt"], once: 500, monthly: 600, request: true },
  { title: "Branding", body: "Logo, colours and tone of voice", category: "Extras", logos: ["figma"], once: 950, from: true, request: true },
  { title: "Shopify store", body: "Your storefront, products and checkout", category: "Extras", logos: ["shopify"], once: 3500, from: true, request: true },
  { title: "Connect a tool", body: "One booking, payment or ordering tool, connected to your site", category: "Extras", logos: ["fresha", "square", "ubereats"], once: 349 },
];

// Packages: several services for less than their parts. Picking one ticks what it includes.
export type Bundle = { id: string; name: string; blurb: string; includes: string[]; once: number; monthly: number; call?: string };

const launch = ["Website build", "AEO and SEO setup", "Google Business Profile setup"];
export const bundles: Bundle[] = [
  {
    id: "launch",
    name: "Launch",
    blurb: "A website of up to 5 pages, set up for Google and AI, with your Google Business Profile done.",
    includes: launch,
    once: quoted.launch,
    monthly: 0,
  },
  {
    id: "launch-and-grow",
    name: "Launch and grow",
    blurb: "Launch, then hosting and care, and monthly work on Google, Maps, AI search and your reviews.",
    includes: [...launch, "Hosting and care", "Search growth"],
    once: quoted.launch,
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
  opentable: tool("OpenTable", "https://www.opentable.co.uk/", "opentable.png"),
  resdiary: tool("ResDiary", "https://www.resdiary.com/", "resdiary.png"),
  sevenrooms: tool("SevenRooms", "https://sevenrooms.com/", "sevenrooms.png"),
  designmynight: tool("DesignMyNight", "https://www.designmynight.com/", "designmynight.png"),
  thefork: tool("TheFork", "https://www.thefork.co.uk/", "thefork.png"),
  resy: tool("Resy", "https://resy.com/", "resy.png"),
  deliveroo: tool("Deliveroo", "https://deliveroo.co.uk/", "deliveroo.png"),
  ubereats: tool("Uber Eats", "https://www.ubereats.com/gb", "ubereats.png"),
  justeat: tool("Just Eat", "https://www.just-eat.co.uk/", "just-eat.png"),
  mindbody: tool("Mindbody", "https://www.mindbodyonline.com/", "mindbodyonline.png"),
  glofox: tool("Glofox", "https://www.glofox.com/", "glofox.png"),
  classpass: tool("ClassPass", "https://classpass.com/", "classpass.png"),
  teamup: tool("TeamUp", "https://goteamup.com/", "goteamup.png"),
  momence: tool("Momence", "https://momence.com/", "momence.png"),
  gymcatch: tool("Gymcatch", "https://gymcatch.com/", "gymcatch.png"),
  wodify: tool("Wodify", "https://www.wodify.com/", "wodify.png"),
  fresha: tool("Fresha", "https://www.fresha.com/", "fresha.png"),
  booksy: tool("Booksy", "https://booksy.com/", "booksy.png"),
  treatwell: tool("Treatwell", "https://www.treatwell.co.uk/", "treatwell.png"),
  phorest: tool("Phorest", "https://www.phorest.com/", "phorest.png"),
  timely: tool("Timely", "https://www.gettimely.com/", "gettimely.png"),
  vagaro: tool("Vagaro", "https://www.vagaro.com/", "vagaro.png"),
  squire: tool("Squire", "https://www.getsquire.com/", "getsquire.png"),
  squareAppointments: tool("Square Appointments", "https://squareup.com/gb/en/appointments", "square.svg"),
  setmore: tool("Setmore", "https://www.setmore.com/", "setmore.png"),
  cliniko: tool("Cliniko", "https://www.cliniko.com/", "cliniko.png"),
  jane: tool("Jane", "https://jane.app/", "jane.png"),
  semble: tool("Semble", "https://www.semble.io/", "semble.png"),
  calendly: tool("Calendly", "https://calendly.com/", "calendly.png"),
  cal: tool("Cal.com", "https://cal.com/", "cal.png"),
  jobber: tool("Jobber", "https://getjobber.com/", "getjobber.png"),
  tradify: tool("Tradify", "https://www.tradifyhq.com/", "tradifyhq.png"),
  servicem8: tool("ServiceM8", "https://www.servicem8.com/", "servicem8.png"),
  checkatrade: tool("Checkatrade", "https://www.checkatrade.com/", "checkatrade.png"),
  shopify: tool("Shopify", "https://www.shopify.com/uk", "shopify.png"),
  squareOnline: tool("Square Online", "https://squareup.com/gb/en/online-store", "square.svg"),
  wix: tool("Wix", "https://www.wix.com/", "wix.png"),
  woocommerce: tool("WooCommerce", "https://woocommerce.com/", "woocommerce.png"),
};

export const bookingTools: { sector: string; tools: Tool[] }[] = [
  { sector: "Restaurants and cafés", tools: [t.opentable, t.resdiary, t.sevenrooms, t.designmynight, t.thefork, t.resy, t.deliveroo, t.ubereats, t.justeat] },
  { sector: "Gyms and studios", tools: [t.mindbody, t.glofox, t.classpass, t.teamup, t.momence, t.gymcatch, t.wodify] },
  { sector: "Nails and beauty", tools: [t.fresha, t.booksy, t.treatwell, t.phorest, t.timely, t.vagaro] },
  { sector: "Barbers", tools: [t.booksy, t.squire, t.fresha, t.squareAppointments, t.setmore, t.timely] },
  { sector: "Clinics and health", tools: [t.cliniko, t.jane, t.semble, t.setmore, t.calendly, t.cal] },
  { sector: "Trades", tools: [t.jobber, t.tradify, t.servicem8, t.checkatrade, t.calendly] },
  { sector: "Shops", tools: [t.shopify, t.squareOnline, t.wix, t.woocommerce] },
];

export const paymentTools: Tool[] = [
  tool("Stripe", "https://stripe.com/gb", "stripe.png"),
  tool("Square", "https://squareup.com/gb", "square.svg"),
  tool("SumUp", "https://www.sumup.com/en-gb/", "sumup.png"),
  tool("PayPal", "https://www.paypal.com/uk", "paypal.png"),
  tool("Zettle by PayPal", "https://www.zettle.com/gb", "zettle.png"),
  tool("Dojo", "https://dojo.tech/", "dojo.png"),
  tool("GoCardless", "https://gocardless.com/", "gocardless.png"),
  tool("Klarna", "https://www.klarna.com/uk/", "klarna.png"),
  tool("Apple Pay", "https://www.apple.com/uk/apple-pay/", "applepay.svg"),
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
    name: "The London Grooming Company",
    url: "https://www.londongrooming.com",
    domain: "londongrooming.com",
    image: "/work/londongrooming.jpg",
    variant: "dusk",
    sector: "Online shop",
    summary: "A men's grooming brand, made in England, with a routine finder that suggests what to buy.",
    built: ["Design"],
  },
  {
    name: "Richard Knight, ACSI",
    url: "https://www.richardknightuk.com",
    domain: "richardknightuk.com",
    image: "/work/richardknightuk.jpg",
    variant: "dusk",
    sector: "Private wealth advice",
    summary: "A website for a British wealth advisor who works with expats in Thailand.",
    built: ["Design and build", "100+ pages", "Online booking", "SEO and AEO"],
  },
  {
    name: "Private Clubs",
    url: "https://www.theprivateclubs.com",
    domain: "theprivateclubs.com",
    own: true,
    image: "/work/theprivateclubs.jpg",
    variant: "forest",
    sector: "Membership directory",
    summary: "A directory of private membership clubs, with club profiles, maps, and rankings.",
    built: ["Design and build", "Maps and rankings", "AI assistant"],
  },
  {
    name: "CreatorBrands",
    url: "https://creatorbrands.xyz",
    domain: "creatorbrands.xyz",
    own: true,
    image: "/work/creatorbrands.jpg",
    variant: "ember",
    sector: "Creator brand directory",
    summary: "A directory and community for creator-led brands, ranked by performance.",
    built: ["Design and build", "Brand rankings", "Community", "SEO and AEO"],
  },
] as const;

// How I work: seven steps, from first message to monthly care. Titles stay on one line.
export const steps = [
  {
    title: "Send your request",
    body: "Pick your services, then answer a few quick questions. About two minutes.",
  },
  {
    title: "Draft in 24 hours",
    body: "I design your homepage, written for your business, and send it to you within 24 hours.",
  },
  {
    title: "Approve and pay half",
    body: "Approve the draft, pay half the fixed price, and I finish the rest.",
  },
  {
    title: "Connect your tools",
    body: "Bookings, payments, forms, reviews and WhatsApp, wired in so every enquiry reaches you.",
  },
  {
    title: "Tune for Google and AI",
    body: "Speed and the SEO and AEO basics, checked page by page, so Google and AI assistants know what you do and where.",
  },
  {
    title: "Go live",
    body: "Every page tested and your domain connected. You pay the second half, and your site goes live.",
  },
  {
    title: "Looked after, monthly",
    body: "Hosting, updates and fixes, plus a monthly report. Cancel any time.",
  },
];

export const audiences = [
  "Trades and home services",
  "Restaurants and cafés",
  "Salons and barbers",
  "Clinics and health",
  "Gyms and studios",
  "Shops",
  "Professional services",
  "Hotels and B&Bs",
];

// Questions about the extra services; the homepage leaves these to /services.
export const servicesFaq = (q: string) => /AEO|SEO|other services|ad spend|ad accounts|ChatGPT Ads|package|automations/.test(q);

export const faqs = [
  {
    q: "What happens after I send my request?",
    a: "I design your homepage and send you the draft within 24 hours. You approve it and pay half, I finish your website, and you pay the other half before it goes live.",
  },
  {
    q: "When do I pay?",
    a: "For your website, half once you've approved your homepage draft and half before launch, with hosting starting when your site goes live. For other services, once we've agreed what you need and the price. Prices are in US dollars. Monthly services renew each month until you cancel. No VAT to add.",
  },
  {
    q: "How fast is it?",
    a: "Your homepage draft arrives within 24 hours. Once you approve it, you get a go-live date with your fixed price. Bigger sites, with extra pages, online booking or a shop, take longer.",
  },
  {
    q: `What do I get for ${$(quoted.website)}?`,
    a: `A custom website of up to 5 pages: design, copy, a contact form, click-to-call and one booking or payment link. Up to 10 pages is ${$(quoted.website10)}. If you need more, like a shop, I'll give you a fixed price with your draft, before you pay anything.`,
  },
  {
    q: `What do I get for ${$(quoted.care)} a month?`,
    a: "Hosting, an SSL certificate, security updates and fixes, and a monthly report on how you're doing on Google and in AI answers.",
  },
  {
    q: "Can I cancel Hosting and care?",
    a: "Yes. Every monthly service is month to month, with no contract. Email me and it stops at the end of the month you've paid for.",
  },
  {
    q: "What's AEO?",
    a: "Answer engine optimisation. More people now ask AI assistants like ChatGPT, Claude, Gemini, Perplexity, Copilot, Grok, Meta AI and Muse for recommendations. AEO helps those assistants understand your business, so they can suggest you.",
  },
  {
    q: "How is that different from SEO?",
    a: "SEO, or search engine optimisation, helps you rank on Google and Google Maps. AEO helps you appear in AI answers. They work together. Every website I build has the basics of both; the AEO and SEO setup adds the check, the tracking and a written before and after.",
  },
  {
    q: "How are the other services priced?",
    a: "Every price is on the services page, in US dollars. Tick what you want and the total adds up as you go, then send your request. Where a price says “from”, I confirm it before any work starts.",
  },
  {
    q: "Where does my ad spend go?",
    a: "Straight to Google, Meta or OpenAI, on your own card. The monthly fee pays for me to set up, run and improve the ads. Nothing is marked up.",
  },
  {
    q: "Do I own my ad accounts?",
    a: "Yes. Your ad accounts, your audiences and your data stay yours, whether we keep working together or not.",
  },
  {
    q: "What are ChatGPT Ads?",
    a: "Ads shown in ChatGPT, labelled and kept separate from its answers. They're new and not open in every country yet, so I check yours first. I'd start with a small budget alongside Google, and see what they bring before spending more.",
  },
  {
    q: "Do I own the automations?",
    a: "Yes. The automations, chat and receptionist set up for you are yours, not rented back to you. Where one runs on a third-party tool, like a phone or calendar service, that tool has its own fee and I'll name it before you buy.",
  },
  {
    q: "What's in a package?",
    a: "Several services for less than buying them one by one. Launch is a website of up to 5 pages, the AEO and SEO setup and your Google Business Profile setup. Launch and grow adds hosting and care, and monthly work on Google, Maps, AI search and your reviews.",
  },
  {
    q: "Will I own my website?",
    a: "Yes. Your website and everything on it belongs to you.",
  },
  {
    q: "I already have a website. Can you help?",
    a: "Yes. I can redesign it, move it to faster hosting, or work on its SEO and AEO.",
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
    options: ["New website", "Redesign my website", "SEO and AEO", "Google Business Profile", "AI transformation", "Automation", "Hosting and care", "Something else"],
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
    hint: "It helps me suggest the right size of job. In US dollars. Monthly costs are separate.",
    options: ["Under $2,000", "$2,000 to $7,500", "More than $7,500", "Not sure yet"],
  },
  {
    id: "timing",
    label: "Start",
    title: "When would you like to start?",
    options: ["As soon as possible", "In the next month", "In the next few months", "Just exploring"],
  },
];
