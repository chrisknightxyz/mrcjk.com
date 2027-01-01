// The three example businesses on the homepage (components/name-it.tsx, found.tsx). `wide` and `tall` are the stops their pages make on a computer and a phone.
export type Stop = [page: string, part: string, seconds: number];
type Pair = [string, string];
export type Business = {
  kind: string; flow: string; name: string; page: "flowers" | "plumbing" | "payroll"; wide: Stop[]; tall: Stop[];
  ask: string; title: string; text: string; answer: string; asks: Pair[]; outs: Pair[];
  color: string; // the pin and the initial, in the business's own color
  near: string; // what its listing says on the map
  sent: string; // the text its customer gets
  // One customer's message, and what happens to it. Nothing goes out until the owner says yes.
  job: { from: string; at: string; via: string; says: string; read: Pair[]; check: Pair; reply: string; done: [string, string, string] };
};

export const businesses: Business[] = [
  {
    kind: "Shop", flow: "Ecommerce", name: "Your Flower Shop", page: "flowers",
    wide: [["home", "", 4], ["home", ".week", 3.5], ["home", ".sub", 3], ["product", "", 3.5]],
    tall: [["product", "", 5], ["done", "", 4.5]],
    ask: "Who delivers flowers in Chicago today?", title: "Tulips, delivered today in Chicago", text: "Cut this morning. Order by 2 PM and they're at the door by five.",
    answer: "delivers today if you order by 2 PM. Tulips start at $54.",
    asks: [["Who delivers flowers?", "ChatGPT"], ["Flower delivery Chicago", "Google"], ["Best thank you gift", "Gemini"], ["Florist open now", "Google Maps"]],
    outs: [["New order", "20 tulips, $88"], ["New subscriber", "Every 2 weeks"], ["Wedding request", "June, 80 guests"]],
    color: "#c4531d", near: "Florist, open until 6 PM", sent: "Your tulips are on the 3 PM run.",
    job: { from: "Maya", at: "11:20 AM", via: "Website form", says: "Can you get 20 tulips to my mom's by 5 today? It's 412 West Oak Street.", read: [["Order", "20 tulips"], ["Where", "412 W Oak St"], ["By", "5 PM today"]], check: ["Stock and deliveries", "60 tulips left, room on the 3 PM run"], reply: "Hi Maya, yes. 20 tulips for $88, at her door by 5. Here's the link to pay.", done: ["Order added to today's list", "Stop added to the 3 PM run", "Thank-you note set for tomorrow"] },
  },
  {
    kind: "Home services", flow: "Main street", name: "Your Plumbing Co.", page: "plumbing",
    wide: [["home", "", 4], ["home", ".wait", 3.5], ["home", ".price", 3.5], ["way", "", 3.5]],
    tall: [["call", "", 6], ["way", "", 5]],
    ask: "Who can fix a burst pipe in Austin tonight?", title: "Burst pipe repair in Austin, day and night", text: "Shut the red valve, then call. A plumber answers. One price before we start.",
    answer: "answers the phone day and night, and a burst pipe is $195.",
    asks: [["Who fixes burst pipes?", "ChatGPT"], ["Plumber near me", "Google"], ["Plumber open now", "Google Maps"], ["Best plumber in Austin", "Gemini"]],
    outs: [["New call", "8:04 PM"], ["Estimate request", "8:31 PM"], ["Visit booked", "Tomorrow, 9 AM"]],
    color: "#1747c4", near: "Plumber, open now", sent: "Luis is on his way. He'll be there at 8:45.",
    job: { from: "Dan", at: "8:04 PM", via: "Text message", says: "Water's coming through the kitchen ceiling. Can someone come tonight?", read: [["Problem", "Burst pipe"], ["Where", "Austin 78704"], ["When", "Tonight"]], check: ["On-call calendar", "Luis is free at 8:45 PM"], reply: "Hi Dan, Luis can be there at 8:45. It's $195. Turn the red valve off now.", done: ["Visit booked for 8:45 PM", "Luis has the address", "Invoice ready for when it's fixed"] },
  },
  {
    kind: "Software", flow: "Startups", name: "Your Software Co.", page: "payroll",
    wide: [["home", "", 4], ["run", "", 5], ["home", ".lt", 3.5]],
    tall: [["paid", "", 5]],
    ask: "What's the easiest payroll app for a small team?", title: "Payroll for small teams: payday is one button", text: "Pay everyone in one press. Federal, state and city taxes are filed for you.",
    answer: "pays the whole team in one press and files the taxes for you.",
    asks: [["Easiest payroll app?", "ChatGPT"], ["Small team payroll", "Google"], ["Compare payroll tools", "Perplexity"], ["Payroll with Slack", "Google"]],
    outs: [["Demo booked", "Thursday, 2 PM"], ["New signup", "Team of 12"], ["Investor email", "Reply today"]],
    color: "#0b5c40", near: "Software, demos this week", sent: "Your demo is booked for Thursday, 2 PM.",
    job: { from: "Priya", at: "4:36 PM", via: "Website chat", says: "We're 12 people in Denver and still on spreadsheets. Can we see it this week?", read: [["Team", "12 people"], ["Where", "Denver"], ["Wants", "A demo"]], check: ["Sales calendar", "Thursday at 2 PM is open"], reply: "Hi Priya, Thursday at 2 works. I'll set it up with a team of 12, so it looks like yours.", done: ["Demo booked for Thursday", "Priya added to the CRM", "Reminder set for Thursday, 9 AM"] },
  },
];
