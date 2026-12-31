import { Computer, Phone } from "@/components/exhibit";
import { Floor, Grow } from "@/components/floor";
import type { Site } from "@/components/site-screen";
import { HUGE, TextLink, WRAP } from "@/components/ui";
import { caseStudies } from "@/content/site";

// Every live website, one to a floor, each hung its own way. Black and white around them, so the only color is theirs.
const hung: Record<string, "wide" | "left" | "right" | "phone"> = {
  richardknightuk: "wide",
  theprivateclubs: "left",
  londongrooming: "wide",
  hackhouse: "right",
  creatorbrands: "phone",
};

function Words({ site: c, wide }: { site: Site; wide?: boolean }) {
  return (
    <div className={wide ? "mt-10 grid gap-x-20 gap-y-6 lg:mt-14 lg:grid-cols-[1.35fr_1fr] lg:items-end" : ""}>
      <h2 className={`${HUGE} text-balance ${wide ? "" : "!text-[clamp(44px,12vw,64px)] lg:!text-[clamp(56px,5.6vw,84px)]"}`}>
        <span className="mb-3 block text-[16px] leading-6 tracking-normal text-muted">{c.sector}</span>
        {c.short}
      </h2>
      <div className={wide ? "" : "mt-6"}>
        <p className="max-w-[40ch] text-[20px] leading-7 tracking-[-0.01em] lg:text-[24px] lg:leading-8">
          {c.line}
          {c.own && " My own product."}
        </p>
        <p className="mt-3 text-[16px] leading-6 text-muted">My part: {c.part.join(", ").toLowerCase().replace("seo and aeo", "SEO and AEO").replace("ai assistant", "AI assistant")}</p>
        <div className="mt-4 flex flex-wrap gap-x-8">
          <TextLink href={`/work/${c.slug}`}>Read the story</TextLink>
          <TextLink href={c.url}>{c.domain}</TextLink>
        </div>
      </div>
    </div>
  );
}

function SiteFloor({ site: c, i }: { site: Site; i: number }) {
  const how = hung[c.shot] ?? "wide";
  return (
    <Floor tone={i % 2 ? "night" : "paper"} id={c.slug}>
      <div className={WRAP}>
        {how === "wide" && (
          <>
            <Grow className="relative pb-[9%] pr-[7%] sm:pb-[5%]">
              <Computer site={c} sizes="(min-width: 1280px) 1200px, 95vw" />
              <span className="absolute bottom-0 right-0 block w-[22%] sm:w-[17%]">
                <Phone site={c} sizes="(min-width: 1024px) 240px, 24vw" />
              </span>
            </Grow>
            <Words site={c} wide />
          </>
        )}
        {(how === "left" || how === "right") && (
          <div className={`grid items-center gap-x-20 gap-y-10 ${how === "left" ? "lg:grid-cols-[1.7fr_1fr]" : "lg:grid-cols-[1fr_1.7fr]"}`}>
            <Grow className={how === "right" ? "lg:order-2" : ""}>
              <Computer site={c} />
            </Grow>
            <Words site={c} />
          </div>
        )}
        {how === "phone" && (
          <div className="grid items-center gap-x-20 gap-y-12 sm:grid-cols-2">
            <Grow className="mx-auto w-[68%] sm:w-full sm:max-w-[min(360px,calc((100svh-160px)*0.462))]">
              <Phone site={c} />
            </Grow>
            <Words site={c} />
          </div>
        )}
      </div>
    </Floor>
  );
}

export function Sites() {
  return caseStudies.map((c, i) => <SiteFloor key={c.url} site={c} i={i} />);
}
