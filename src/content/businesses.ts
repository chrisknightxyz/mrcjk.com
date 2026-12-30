// The three example businesses on the homepage. `wide` and `tall` are the stops their pages make on a computer and a phone.
export type Stop = [page: string, part: string, seconds: number];
type Pair = [string, string];
export type Business = {
  kind: string; flow: string; name: string; page: "flowers" | "plumbing" | "payroll"; wide: Stop[]; tall: Stop[];
  ask: string; title: string; text: string; answer: string; asks: Pair[]; outs: Pair[];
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
  },
  {
    kind: "Home services", flow: "Main street", name: "Your Plumbing Co.", page: "plumbing",
    wide: [["home", "", 4], ["home", ".wait", 3.5], ["home", ".price", 3.5], ["way", "", 3.5]],
    tall: [["call", "", 6], ["way", "", 5]],
    ask: "Who can fix a burst pipe in Austin tonight?", title: "Burst pipe repair in Austin, day and night", text: "Shut the red valve, then call. A plumber answers. One price before we start.",
    answer: "answers the phone day and night, and a burst pipe is $195.",
    asks: [["Who fixes burst pipes?", "ChatGPT"], ["Plumber near me", "Google"], ["Plumber open now", "Google Maps"], ["Best plumber in Austin", "Gemini"]],
    outs: [["New call", "8:04 PM"], ["Estimate request", "8:31 PM"], ["Visit booked", "Tomorrow, 9 AM"]],
  },
  {
    kind: "Software", flow: "Startups", name: "Your Software Co.", page: "payroll",
    wide: [["home", "", 4], ["run", "", 5], ["home", ".lt", 3.5]],
    tall: [["paid", "", 5]],
    ask: "What's the easiest payroll app for a small team?", title: "Payroll for small teams: payday is one button", text: "Pay everyone in one press. Federal, state and city taxes are filed for you.",
    answer: "pays the whole team in one press and files the taxes for you.",
    asks: [["Easiest payroll app?", "ChatGPT"], ["Small team payroll", "Google"], ["Compare payroll tools", "Perplexity"], ["Payroll with Slack", "Google"]],
    outs: [["Demo booked", "Thursday, 2 PM"], ["New signup", "Team of 12"], ["Investor email", "Reply today"]],
  },
];
