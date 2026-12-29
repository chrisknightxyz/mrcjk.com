// All copy, prices and contact details for the site live here.
// Edit this file to change what the pages say; the layout reads from it.

export const site = {
  name: "Chris Knight",
  url: "https://www.mrcjk.com",
  email: "chris@mrcjk.com",
  location: "United Kingdom",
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

export const mailto = (subject: string, body = "") =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

// The catalogue, grouped by category in this order, with every price on the site. The menu on
// /pricing adds these up and /api/checkout charges them, so this list is the one source of truth.
// once: one-off (or setup) in pounds; monthly: per month, renewing until cancelled; from: the
// starting price for a standard job; call: scoped on a call, so it isn't sold online.
export type Service = {
  title: string;
  body: string;
  category: string;
  once?: number;
  monthly?: number;
  from?: boolean;
  call?: string;
  // Starts with a request, never paid online first: the website is paid for once the draft is
  // approved, hosting starts when the site is live, and a "from" price isn't final until it's agreed.
  request?: boolean;
};

export const services: Service[] = [
  { title: "Website build", body: "Your homepage draft in 24 hours", category: "Website and hosting", once: 999, from: true, request: true },
  { title: "Hosting and care", body: "Hosting, updates, fixes and a monthly report", category: "Website and hosting", monthly: 99, request: true },
  { title: "Local SEO", body: "Monthly work on your Google and Maps ranking", category: "Search", monthly: 399 },
  { title: "Google Business Profile", body: "Set up right: details, photos and hours", category: "Search", once: 249 },
  { title: "Analytics and tracking", body: "Track calls, forms and sales", category: "Search", once: 249 },
  { title: "AEO", body: "Monthly work so AI assistants can recommend you", category: "AI search", monthly: 299 },
  { title: "AI visibility check", body: "What AI assistants say about you, in writing", category: "AI search", once: 149 },
  { title: "Google Ads", body: "Ads for people searching now; spend paid to Google", category: "Ads", once: 249, monthly: 299 },
  { title: "Meta Ads", body: "Facebook and Instagram; spend paid to Meta", category: "Ads", once: 249, monthly: 299 },
  { title: "ChatGPT Ads", body: "New: ads in ChatGPT; spend paid to OpenAI", category: "Ads", once: 249, monthly: 299 },
  { title: "Reviews and reputation", body: "More reviews, better replies", category: "Marketing", monthly: 99 },
  { title: "Social media management", body: "Posts and replies, handled", category: "Marketing", monthly: 399 },
  { title: "Email newsletters", body: "Emails that bring customers back", category: "Marketing", monthly: 199 },
  { title: "Branding and identity", body: "Logo, colours and tone of voice", category: "Marketing", once: 495, from: true, request: true },
  { title: "Photo and video", body: "Shot at your business", category: "Marketing", call: "Quoted on a call" },
  { title: "Shopify store", body: "Your storefront, products and checkout", category: "Integrations", once: 1999, from: true, request: true },
  { title: "Online booking", body: "Fresha, Booksy, OpenTable and more", category: "Integrations", once: 249 },
  { title: "Online payments", body: "Stripe, Square, SumUp and more", category: "Integrations", once: 249 },
  { title: "Online ordering", body: "Deliveroo, Uber Eats and Just Eat", category: "Integrations", once: 249 },
  { title: "AI plan", body: "Where AI saves you time, in writing; taken off a full AI build", category: "AI", once: 995 },
  { title: "AI receptionist", body: "Answers calls and books, 24/7", category: "AI", once: 999, monthly: 149 },
  { title: "Website chat and lead capture", body: "Answers visitors, qualifies them and books calls", category: "AI", once: 499, monthly: 79 },
  { title: "Quote and invoice automation", body: "Same-day quotes, chased, then invoiced", category: "AI", once: 1495, monthly: 99 },
  { title: "AI admin automation", body: "Rekeying, chasing, filing and reports, removed", category: "AI", call: "From £1,495, quoted on a call" },
  { title: "AI training", body: "Half a day with your team, plus a follow-up", category: "AI", once: 695 },
  { title: "AI for your business", body: "Assistants, automation and training for your team", category: "AI", call: "From £4,999, then £399 a month" },
];

// Two prices quoted across the site, from the list above.
export const build = services[0];
export const care = services[1];

// Bundles: several services for less than their parts. Picking one ticks what it includes.
export type Bundle = { id: string; name: string; blurb: string; includes: string[]; once: number; monthly: number; call?: string };

export const bundles: Bundle[] = [
  {
    id: "get-found",
    name: "Get found",
    blurb: "A website, looked after, with monthly work on your Google and Maps ranking.",
    includes: ["Website build", "Hosting and care", "Local SEO", "Google Business Profile"],
    once: 999,
    monthly: 449,
  },
  {
    id: "get-leads",
    name: "Get leads",
    blurb: "Get found, plus AI search, Google Ads and an AI receptionist for every call. One setup fee covers it all.",
    includes: ["Website build", "Hosting and care", "Local SEO", "Google Business Profile", "AEO", "Google Ads", "AI receptionist"],
    once: 999,
    monthly: 999,
  },
  {
    id: "everything",
    name: "Everything",
    blurb: "AI across your business, your website, SEO and AEO, and Google, Meta and ChatGPT Ads.",
    includes: ["Website build", "Hosting and care", "Local SEO", "Google Business Profile", "AEO", "Google Ads", "Meta Ads", "ChatGPT Ads", "AI for your business"],
    once: 4999,
    monthly: 1999,
    call: "From £4,999, then from £1,999 a month",
  },
];

// A link-safe id for a service, used in basket links such as /pricing?add=local-seo,aeo.
export const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// More work and press, listed under the case studies. Titles come from each link.
export const portfolio: { title: string; source: string; url: string }[] = [
  {
    title: "Creator economy startup Superjoi raises $2.5 million",
    source: "Business Insider · 2022",
    url: "https://www.businessinsider.com/exclusive-creator-economy-startup-superjoi-raises-25-million-2022-4",
  },
  {
    title: "Manchester City and Fantom",
    source: "The Guardian · 2018",
    url: "https://www.theguardian.com/sport/2018/aug/19/manchester-city-fantom",
  },
  {
    title: "Pepsi Max among first UK brands to embrace Snapchat Sponsored Lenses",
    source: "The Drum",
    url: "https://www.thedrum.com/news/pepsi-max-among-first-uk-brands-embrace-snapchat-sponsored-lenses-chelfie-valentines",
  },
  { title: "Google, a case study", source: "Forever Beta", url: "https://forever-beta.com/case-study/google/" },
];

export const caseStudies = [
  {
    name: "The London Grooming Company",
    url: "https://www.londongrooming.com",
    domain: "londongrooming.com",
    image: "/work/londongrooming.jpg",
    size: [1280, 800],
    sector: "Online shop",
    summary: "A men's grooming brand, made in England. The shop asks four questions, or takes a photo, and builds your routine.",
    built: ["Design"],
  },
  {
    name: "Private Clubs",
    url: "https://www.theprivateclubs.com",
    domain: "theprivateclubs.com",
    own: true,
    image: "/work/theprivateclubs.jpg",
    size: [1440, 900],
    sector: "Membership directory",
    summary: "Private membership clubs around the world, with profiles, maps, rankings and an AI assistant that recommends one.",
    built: ["Design and build", "Maps and rankings", "AI assistant"],
  },
  {
    name: "Richard Knight, ACSI",
    url: "https://www.richardknightuk.com",
    domain: "richardknightuk.com",
    image: "/work/richardknightuk.jpg",
    size: [1440, 900],
    sector: "Private wealth advice",
    summary: "A British wealth adviser who works with expats in Thailand. Over 100 pages, with online booking.",
    built: ["Design and build", "Online booking", "SEO and AEO"],
  },
  {
    name: "CreatorBrands",
    url: "https://creatorbrands.xyz",
    domain: "creatorbrands.xyz",
    own: true,
    image: "/work/creatorbrands.jpg",
    size: [1440, 900],
    sector: "Creator brand directory",
    summary: "A directory and community for brands made by creators, ranked by performance.",
    built: ["Design and build", "Brand rankings", "Community"],
  },
] as const;

// The tabs, in order. Each opens a room.
export const tabs = [
  { label: "Work", href: "/work", hint: "Sites you can visit" },
  { label: "Services", href: "/services", hint: "Websites, AI, being found" },
  { label: "Start", href: "/start", hint: "Four questions, two minutes" },
  { label: "Pricing", href: "/pricing", hint: "Every price, on one page" },
] as const;

// The services page: six things I do, each made of catalogue categories above.
export const disciplines = [
  { id: "websites", name: "Websites", line: "Designed for your business, not from a template", categories: ["Website and hosting"], body: "I write and design your homepage first, and send it within 24 hours. You pay once you've approved it. Then I build the rest, connect your domain and look after it every month." },
  { id: "ai", name: "AI", line: "Calls answered, quotes sent, admin done", categories: ["AI"], body: "I start with how your week runs and where the hours go. Then I set up AI where it saves the most: the phone, the inbox, the quotes, the filing. Your team learns to use it, and what I set up is yours." },
  { id: "found", name: "Being found", line: "On Google, on Maps and in AI answers", categories: ["Search", "AI search"], body: "People still search Google. They also ask ChatGPT. I set up your site and your Google profile so both can tell what you do, where you do it and how to reach you." },
  { id: "ads", name: "Ads", line: "Google, Meta and ChatGPT", categories: ["Ads"], body: "I set up the ads, run them and improve them. You pay the platform for your ad spend on your own card, and the accounts stay yours." },
  { id: "brand", name: "Brand and marketing", line: "How you look and what you say", categories: ["Marketing"], body: "Logo, photos, posts, emails and reviews, so the business looks the same wherever someone meets it." },
  { id: "tools", name: "Bookings and shops", line: "The tools you already use, connected", categories: ["Integrations"], body: "Tables, appointments, orders and payments, working from your own website. I connect the tool you already use, or help you pick one." },
] as const;

// How a website happens, from first message to live.
export const steps = [
  { title: "You tell me", body: "Four questions and your details. About two minutes." },
  { title: "I draft", body: "Your homepage, written and designed, within 24 hours." },
  { title: "You approve", body: "Then you pay the fixed price, and I build the rest." },
  { title: "It goes live", body: "Your domain, your tools, every page tested. Hosting starts that day." },
];

export const faqs = [
  {
    q: "What happens after I send my request?",
    a: "I design your homepage and send you the draft within 24 hours. You approve it, pay, and I finish and launch your website.",
  },
  {
    q: "When do I pay?",
    a: "For your website, after you've approved your first draft, with hosting starting when your site goes live. For other services, once we've agreed what you need and the price. Monthly services renew each month until you cancel. No VAT to add.",
  },
  {
    q: "How fast is it?",
    a: "Your homepage draft arrives within 24 hours. Once you approve it, you get a go-live date with your fixed price. Bigger sites, with extra pages, online booking or a shop, take longer.",
  },
  {
    q: "Why does it say “from £999”?",
    a: "£999 covers a focused website for most local businesses. If you need more, like extra pages, online booking or a shop, I'll give you a fixed price with your draft, before you pay anything.",
  },
  {
    q: "What do I get for £99 a month?",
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
    a: "SEO, or search engine optimisation, helps you rank on Google and Google Maps. AEO helps you appear in AI answers. They work together, and every website I build is set up for both.",
  },
  {
    q: "How are the other services priced?",
    a: "Every price is on the pricing page. Tick what you want and the total adds up as you go, then send your request. Photo and video and custom AI work are quoted on a call.",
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
    a: "Ads shown in ChatGPT, labelled and kept separate from its answers, open to UK businesses since mid 2026. They're new, so I'd start with a small budget alongside Google, and see what they bring before spending more.",
  },
  {
    q: "Do I own the automations?",
    a: "Yes. The automations, chat and receptionist set up for you are yours, not rented back to you. Where one runs on a third-party tool, like a phone or calendar service, that tool has its own fee and I'll name it before you buy.",
  },
  {
    q: "What's in a bundle?",
    a: "Several services for less than buying them one by one. Get found is your website, hosting, local SEO and Google Business Profile. Get leads adds AEO, Google Ads and an AI receptionist, with the setup fees included.",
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

// What each first answer means in catalogue terms, for the suggestion at the end of /start.
export const suggestions: Record<string, string[]> = {
  "New website": ["Website build", "Hosting and care"],
  "Redesign my website": ["Website build", "Hosting and care"],
  "Get found on Google": ["Local SEO", "Google Business Profile"],
  "Get recommended by AI": ["AEO"],
  "Hosting and care": ["Hosting and care"],
  "AI for my business": ["AI plan"],
};

// The /start questions. Each answer goes with the request. Someone who arrives with services already
// picked skips the first.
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
    options: ["New website", "Redesign my website", "Get found on Google", "Get recommended by AI", "Hosting and care", "AI for my business", "Something else"],
  },
  {
    id: "business",
    label: "Business",
    title: "What kind of business do you run?",
    options: ["Restaurants and cafés", "Gyms and studios", "Nails and beauty", "Barbers", "Clinics and health", "Trades", "Shops", "Something else"],
  },
  {
    id: "budget",
    label: "Budget",
    title: "What do you want to spend to start?",
    hint: "It helps me suggest the right size of job. Monthly costs are separate.",
    options: ["Under £1,000", "£1,000 to £5,000", "More than £5,000", "Not sure yet"],
  },
  {
    id: "timing",
    label: "Start",
    title: "When would you like to start?",
    options: ["As soon as possible", "In the next month", "In the next few months", "Just exploring"],
  },
];
