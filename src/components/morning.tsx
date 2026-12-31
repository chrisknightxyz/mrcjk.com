import { AnswerArt, BookedArt, ProfileArt, SeoArt } from "@/components/diner-scenes";
import { Turns } from "@/components/turns";

// What a website does, as one morning at one example diner: someone's hungry, and three minutes later there's a table booked.
const scenes = [
  { at: "10:12 AM", title: "Found on Google", art: <SeoArt /> },
  { at: "10:13 AM", title: "Found on Maps", art: <ProfileArt /> },
  { at: "10:14 AM", title: "Named by AI", art: <AnswerArt framed /> },
  { at: "10:15 AM", title: "Then booked", art: <BookedArt framed /> },
];

export function Morning() {
  return (
    <Turns note="Example: one diner, one hungry customer" what="the pictures" className="mt-6 lg:mt-10">
      <ol tabIndex={0} aria-label="One morning" className="swipe [&>li]:min-w-0 lg:grid-cols-2 lg:!gap-x-10 lg:!gap-y-16">
        {scenes.map((s) => (
          <li key={s.title}>
            {s.art}
            <p className="mt-4 text-[14px] leading-5 tabular-nums text-muted">{s.at}</p>
            <h3 className="text-[24px] leading-8 tracking-[-0.015em]">{s.title}</h3>
          </li>
        ))}
      </ol>
    </Turns>
  );
}
