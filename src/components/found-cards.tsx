import { Grow } from "@/components/floor";
import { Moving } from "@/components/moving";
import { AnswerScene, DesignScene, SearchScene } from "@/components/scenes";

const cards = [
  { art: <DesignScene />, title: "Design", line: "Up to 5 pages, designed and written for you." },
  { art: <SearchScene />, title: "SEO", line: "Set up for Google search." },
  { art: <AnswerScene />, title: "AEO", line: "Set up for ChatGPT and AI search." },
];

// What every website comes with, as three moving pictures. On a phone or tablet they're one row to swipe.
export function FoundCards() {
  return (
    <Grow className="mt-6 lg:mt-10">
      <Moving>
        <ul tabIndex={0} aria-label="With every website" className="swipe lg:grid-cols-3">
          {cards.map((x) => (
            <li key={x.title}>
              {x.art}
              <h3 className="mt-6 text-[20px] leading-7">{x.title}</h3>
              <p className="mt-1 text-[16px] leading-6 text-muted">{x.line}</p>
            </li>
          ))}
        </ul>
      </Moving>
    </Grow>
  );
}
