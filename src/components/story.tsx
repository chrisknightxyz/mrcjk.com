import { AnswerArt, BookedArt, ProfileArt, SeoArt } from "@/components/diner-scenes";
import { WRAP } from "@/components/ui";

// What a website does, as one morning at one example diner: someone's hungry, and four minutes later there's a table booked.
// One full screen each, in the picture's own color. The next one slides over it.
const scenes = [
  { at: "10:12 AM", title: "Found on Google", sub: "SEO, set up", art: <SeoArt bare />, ground: "radial-gradient(90% 90% at 70% 20%, #ffe9b8, #ffd98a 50%, #f4b94f)", ink: "#2b1503", soft: "#6b4310" },
  { at: "10:13 AM", title: "Found on Maps", sub: "Your profile, set up", art: <ProfileArt bare />, ground: "#dfe7ee", ink: "#0b2033", soft: "#3c5568", map: true },
  { at: "10:14 AM", title: "Named by AI", sub: "AEO, set up", art: <AnswerArt />, ground: "radial-gradient(90% 90% at 75% 10%, #cf2a2c, #a81522 55%, #7d0c19)", ink: "#ffffff", soft: "#ffd3c4" },
  { at: "10:15 AM", title: "Then booked", sub: "On your own tools", art: <BookedArt />, ground: "radial-gradient(90% 90% at 75% 10%, #2f659f, #17406f 55%, #0b2444)", ink: "#ffffff", soft: "#b9d3ec" },
];

export function Story() {
  return (
    <div className="story">
      {scenes.map((s) => (
        <section key={s.title} aria-label={s.title} className="scene" style={{ background: s.ground, color: s.ink }}>
          <div className={`${WRAP} scene-in`}>
            <div className="scene-words relative z-10">
              {/* Keeps the words clear of the roads behind them. */}
              {s.map && <span aria-hidden="true" className="absolute -inset-x-10 -inset-y-16 -z-10 bg-[radial-gradient(closest-side,#dfe7ee_72%,transparent)] lg:-inset-x-24 lg:-inset-y-32" />}
              <p className="flex items-baseline gap-3 text-[16px] leading-6 tabular-nums" style={{ color: s.soft }}>
                {s.at} <span className="text-[13px]">Example</span>
              </p>
              <h2 className="mt-2 text-balance text-[36px] leading-[41px] tracking-[-0.025em] sm:text-[56px] sm:leading-[61px] lg:mt-4 xl:text-[72px] xl:leading-[76px]">
                {s.title}
                <span className="block" style={{ color: s.soft }}>
                  {s.sub}
                </span>
              </h2>
            </div>
            <div className="scene-art">{s.art}</div>
          </div>
        </section>
      ))}
    </div>
  );
}
