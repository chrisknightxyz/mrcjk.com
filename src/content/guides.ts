import { quoted } from "@/content/site";
import { usd } from "@/lib/basket";

// Guides at /guides. Each answers one question a buyer asks, with the short answer first. Anything Google does is checked
// against its own pages, linked under `sources`. Change `updated` when the words change.
type Part = { title: string; text?: string[]; list?: string[]; table?: { head: [string, string, string]; rows: [string, string, string][] } };
export type Guide = { slug: string; title: string; short: string; answer: string; updated: string; parts: Part[]; sources?: { name: string; url: string }[]; next: { line: string; label: string; href: string } };

export const guides: Guide[] = [
  {
    slug: "seo-vs-aeo",
    title: "SEO and AEO: what's the difference?",
    short: "What each one means, what they share, and what to do first.",
    answer: "SEO helps your pages show up in search results. AEO helps your business get named when an AI assistant answers a question. Both start with the same thing: clear pages that a machine can read and a person can trust.",
    updated: "2026-12-31",
    parts: [
      {
        title: "Side by side",
        table: {
          head: ["", "SEO", "AEO"],
          rows: [
            ["What someone does", "Types a search and picks from a list", "Asks a question and reads one answer"],
            ["Where", "Google, Bing, Google Maps", "ChatGPT, Gemini, Perplexity, Google's AI answers"],
            ["What you want", "A click", "To be named, quoted or linked"],
            ["How you check", "Search Console", "Ask the assistants yourself, and look for visits from them"],
          ],
        },
      },
      {
        title: "Google says it's the same work",
        text: [
          "Google's advice for its own AI answers is short. There are no extra requirements and no special markup. A page has to be indexed and allowed to show a snippet, and then the usual good habits apply.",
          "So be careful with anyone who sells a secret file or tag for AI. Google says you don't need new machine-readable files or special schema to appear in its AI features.",
          "Other assistants don't publish as much about how they choose. What they can use is what they can read, so clear public facts are the safest thing to work on.",
        ],
      },
      {
        title: "What helps both",
        list: [
          "One page for each question people ask, with the answer in the first lines",
          "Your prices, places and hours in plain text, not inside a picture",
          "The same name, address and phone number on your website and your listings",
          "Pages that load fast and work on a phone",
          "Links between your own pages, so every page can be found",
          "Structured data that matches what the page says",
        ],
      },
      {
        title: "What to do first",
        text: [
          "Search for your business the way a customer would, without using its name. Then ask two or three assistants the same question. Write down who they name.",
          "Open the pages of the businesses that came up and look for the fact you're missing. It's often something simple: a price, an area you cover, or a question nobody answered on your site.",
          "Fix that page before you write anything new.",
        ],
      },
      { title: "What nobody can promise", text: ["Nobody can guarantee the top spot on Google. Google says so itself. And nobody outside those companies controls what an assistant says. If someone promises either one, ask them to put it in writing."] },
    ],
    sources: [
      { name: "Google: AI features and your website", url: "https://developers.google.com/search/docs/appearance/ai-features" },
      { name: "Google: Do you need an SEO?", url: "https://developers.google.com/search/docs/fundamentals/do-i-need-seo" },
    ],
    next: { line: `I put up to 10 pages right for ${usd(quoted.seoSetup)}. It comes with every new website.`, label: "See search", href: "/search" },
  },
  {
    slug: "before-you-pay-for-a-website",
    title: "What to check before you pay for a website",
    short: "Nine questions to ask anyone, including me.",
    answer: "Ask what you'll own, who writes the words, what happens after launch, and what the price leaves out. If the answers are vague before you pay, they won't get clearer afterwards.",
    updated: "2026-12-31",
    parts: [
      {
        title: "Ask about ownership",
        list: [
          "Is the domain in my name? You should be able to log in and see it.",
          "Can I move the website somewhere else? Ask what you'd be given if you left tomorrow.",
          "Who has the logins? You should have your own for the domain, the website and the analytics.",
        ],
      },
      {
        title: "Ask about the work",
        list: [
          "Who writes it? Most late websites are waiting for words. Find out if that's your job.",
          "Who will I talk to? The person who sells it isn't always the person who builds it.",
          "How many rounds of changes do I get, and what does one more cost?",
        ],
      },
      {
        title: "Ask about the money",
        list: [
          "What isn't in the price? Common ones are photos, copy, booking tools, extra pages and hosting.",
          "What do I pay every month, and what stops if I stop paying?",
          "When do I pay, and what happens if I change my mind?",
        ],
      },
      {
        title: "Look at work you can open",
        text: [
          "A picture of a website can hide a lot. Ask for links. Open them on your phone, on mobile data, and try to do the one thing a customer would do: book, buy or call.",
          "If something shown is an idea and not a live website, it should say so.",
        ],
      },
      {
        title: "My own answers",
        text: [
          `A website is from ${usd(quoted.website)} for up to 5 pages. I write it. You get two rounds of changes, and it's yours to keep.`,
          `You pay half to start and half when it's completed. Until I start work, you can have the first half back in full. Hosting with me is ${usd(quoted.care)} a month, and you can host it yourself instead.`,
          "More pages, a store or a member area get a fixed price before you pay anything.",
        ],
      },
    ],
    next: { line: "See what's in the price, line by line.", label: "See websites", href: "/websites#included" },
  },
  {
    slug: "first-job-to-automate",
    title: "Which job should you hand to AI first?",
    short: "A ten-minute way to choose, and three jobs to leave alone.",
    answer: "Start with a job that happens often, follows the same steps each time, and is easy to undo if it goes wrong. Answering the same questions, offering times and sending reminders are good first jobs. Anything that sends money or makes a promise should wait for your yes.",
    updated: "2026-12-31",
    parts: [
      {
        title: "Score your jobs",
        text: ["Write down five jobs you did more than once this week. Give each a point for every yes."],
        list: ["Does it happen at least once a week?", "Could you write the steps on one page?", "Is everything it needs already on a screen somewhere?", "If it went wrong, could you fix it in five minutes?", "Does it wait for you, and cost you something while it waits?"],
      },
      {
        title: "How to read the score",
        table: {
          head: ["Score", "What it means", "What to do"],
          rows: [
            ["4 or 5", "A good first job", "Start here, with one job and no more"],
            ["3", "Possible, with a person checking", "Let AI prepare it, and send it yourself"],
            ["2 or less", "Not yet", "Write the steps down first, then score it again"],
          ],
        },
      },
      {
        title: "Decide where you say yes",
        text: [
          "Before anything is built, split the job in three. What can it do alone? What needs your yes? When should it stop and pass the person to you?",
          "Take booking a repair visit. It can offer an open time by itself. A price over your limit needs your yes. A burst pipe goes straight to a person.",
        ],
      },
      {
        title: "Leave these alone at first",
        list: ["Complaints. People who are upset want a person.", "Advice that needs a license, such as legal, medical or financial advice.", "Anything you can't check afterwards. If there's no record, you can't put it right."],
      },
      {
        title: "Test it before customers meet it",
        text: ["Run it on last week's messages first. Read what it would have said. Then let it work with you approving every reply, and take your hand off one step at a time."],
      },
    ],
    next: { line: `I build one job, start to finish, from ${usd(quoted.automation)}. Play through eight of them first.`, label: "See AI automation", href: "/ai" },
  },
];

// Reading time, at 200 words a minute.
export const minutes = (g: Guide) => Math.max(2, Math.round([g.answer, ...g.parts.flatMap((p) => [p.title, ...(p.text ?? []), ...(p.list ?? []), ...(p.table?.rows.flat() ?? [])])].join(" ").split(" ").length / 200));
