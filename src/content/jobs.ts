import type { LogoId } from "@/content/site";

// Eight jobs AI can take on, told step by step for one made-up plumbing company (components/workflow.tsx on /ai).
// They're scripts: nothing is connected and nothing is sent. `who` is what decides the step that matters: "alone" is a rule
// the owner has set, "you" waits for a yes.
export type Job = {
  id: string;
  title: string;
  line: string;
  logos: LogoId[];
  from: string; // how it arrives
  says: string;
  read: [string, string][];
  gap: [ask: string, answer: string];
  ready: [what: string, words: string];
  who: "alone" | "you";
  rule: string;
  done: string[];
  after: string;
};

export const jobs: Job[] = [
  {
    id: "calls", title: "Answer calls", line: "Every call answered, and booked in.", logos: ["googlecalendar", "jobber"],
    from: "Phone call, 7:42 PM", says: "My kitchen faucet won't stop dripping. Can someone come tomorrow?",
    read: [["Job", "Dripping faucet"], ["When", "Tomorrow"], ["Emergency", "No"]],
    gap: ["What's the address?", "18 Barton Lane, in Austin"],
    ready: ["A visit", "Luis is free at 8 AM. It's $95 to come out."],
    who: "alone", rule: "Your rule: book visits under $200 into open slots.",
    done: ["Visit added to the calendar", "Address sent to Luis"], after: "A text at 7 AM: Luis is on his way for 8.",
  },
  {
    id: "bookings", title: "Take bookings", line: "Times offered, held and confirmed.", logos: ["googlecalendar", "whatsapp"],
    from: "WhatsApp, 12:15 PM", says: "Can I move Thursday's visit to Friday?",
    read: [["Customer", "Dana Reed"], ["Has", "Thursday, 2 PM"], ["Wants", "Friday"]],
    gap: ["Morning or afternoon?", "Morning, please"],
    ready: ["A new time", "Friday at 9 AM is open. Thursday at 2 is free again."],
    who: "alone", rule: "Your rule: move visits within working hours.",
    done: ["Calendar changed", "Dana has a confirmation"], after: "A reminder to Dana on Thursday evening.",
  },
  {
    id: "estimates", title: "Send estimates", line: "Written from your prices, sent once you say yes.", logos: ["jobber", "quickbooks"],
    from: "Email, 10:05 AM", says: "How much to replace a 50-gallon water heater?",
    read: [["Job", "Water heater"], ["Size", "50 gallons"], ["Customer", "The Parkers"]],
    gap: ["Is it gas or electric?", "Gas, in the garage"],
    ready: ["An estimate", "$2,150 for the heater, the fitting and taking the old one away."],
    who: "you", rule: "Anything over $500 waits for you.",
    done: ["Estimate emailed", "Job added as waiting"], after: "One friendly nudge if there's no answer in two days.",
  },
  {
    id: "invoices", title: "Chase invoices", line: "Polite reminders until they're paid.", logos: ["quickbooks", "stripe"],
    from: "QuickBooks, 9:00 AM", says: "Invoice 1042 for $640 is seven days late.",
    read: [["Customer", "Oak Street Café"], ["Owes", "$640"], ["Late before", "Never"]],
    gap: ["Has it been paid another way?", "Nothing in the bank yet"],
    ready: ["A reminder", "Hi Ana, a quick note about invoice 1042 for $640. Here's the link to pay."],
    who: "alone", rule: "Your rule: first reminders go out. Anything firmer waits for you.",
    done: ["Reminder sent", "Note added to the invoice"], after: "Once it's paid, it stops and says thank you.",
  },
  {
    id: "follow-ups", title: "Follow up", line: "Nobody who asks gets forgotten.", logos: ["jobber", "whatsapp"],
    from: "Two days after an estimate", says: "No answer from the Parkers yet.",
    read: [["Estimate", "$2,150"], ["For", "Water heater"], ["Last spoke", "Monday"]],
    gap: ["Did they ask anything?", "Yes, how long it takes"],
    ready: ["A message", "It takes about four hours, so you'd have hot water the same evening. Would Tuesday suit you?"],
    who: "you", rule: "You read messages about open estimates first.",
    done: ["Message sent", "Tuesday held for them"], after: "If they say no, it asks why, once, and tells you.",
  },
  {
    id: "reports", title: "Write the report", line: "The numbers you need, every Monday.", logos: ["quickbooks", "googleanalytics"],
    from: "Every Monday, 7:00 AM", says: "How did last week go?",
    read: [["Looks in", "Calendar, QuickBooks"], ["Covers", "Last week"], ["For", "You"]],
    gap: ["One job has no price. Which?", "The Hill Street repair, marked for you"],
    ready: ["Your week", "23 jobs, $9,840 invoiced, $1,310 still owed. Tuesday was the busiest day."],
    who: "alone", rule: "It only goes to you, so it doesn't wait.",
    done: ["Report in your inbox", "Saved beside the last one"], after: "The same time next Monday.",
  },
  {
    id: "documents", title: "Prepare documents", line: "Contracts and forms filled in from what you know.", logos: ["claude", "jobber"],
    from: "Estimate accepted, 3:20 PM", says: "The Parkers said yes to the water heater.",
    read: [["Customer", "The Parkers"], ["Price", "$2,150"], ["Date", "Tuesday"]],
    gap: ["Which form goes with gas work?", "The permit form, from your list"],
    ready: ["Two documents", "The work agreement and the permit form, filled in from the estimate."],
    who: "you", rule: "Nothing is signed or filed without you.",
    done: ["Agreement sent to sign", "Permit form saved to the job"], after: "A reminder if it isn't signed in a day.",
  },
  {
    id: "systems", title: "Update your systems", line: "Type it once. It lands everywhere it should.", logos: ["zapier", "quickbooks"],
    from: "Text message, 4:48 PM", says: "We've moved. The new address is 90 Elm Court.",
    read: [["Customer", "Dana Reed"], ["Change", "Address"], ["Used in", "Three places"]],
    gap: ["Is Friday's visit still on?", "Yes, at 9 AM"],
    ready: ["Three changes", "The new address for Jobber, QuickBooks and Friday's visit."],
    who: "alone", rule: "Your rule: addresses can change. Payment details can't.",
    done: ["Jobber and QuickBooks match", "Friday's visit has the new address"], after: "Luis gets the new directions on Friday morning.",
  },
];
