import { Button } from "@/components/button";
import { Floor } from "@/components/floor";
import { Footer } from "@/components/footer";
import { HowItGoes } from "@/components/how-it-goes";
import { Journey } from "@/components/journey";
import { Maker } from "@/components/maker";
import { AllThree, PillarRows } from "@/components/pillars";
import { SelectedWork } from "@/components/selected-work";
import { SiteHeader } from "@/components/site-header";
import { StartHere } from "@/components/start-here";
import { HEAD, WRAP } from "@/components/ui";
import { contact } from "@/content/site";

// Six sections, one point each: what I do on one business, proof, the three ways in, how it goes and what it costs, who does it, start.
export function Home() {
  return (
    <>
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className={`${WRAP} pb-20 pt-8 lg:pb-28 lg:pt-14`}>
          <Journey eyebrow="Independent AI product engineering studio">
            <div className="rise [animation-delay:80ms] md:pb-2">
              <p className="text-[17px] leading-6 text-body lg:text-[20px] lg:leading-7">Websites, search and AI automation for growing businesses, made by one person from first message to launch.</p>
              <div className="mt-6 grid gap-3">
                <Button href="/start" arrow>
                  Start a project
                </Button>
                <Button href={contact.calUrl} variant="secondary">
                  Book a 15-minute call
                </Button>
              </div>
            </div>
          </Journey>
        </div>
        <Floor tone="paper" id="work">
          <SelectedWork />
        </Floor>
        <Floor id="services">
          <div className={WRAP}>
            <h2 className={HEAD}>
              Start with one <span className="block text-muted">Add the others when you need them</span>
            </h2>
            <div className="mt-10 lg:mt-16">
              <PillarRows />
              <AllThree />
            </div>
          </div>
        </Floor>
        <Floor tone="paper" id="pricing">
          <HowItGoes />
        </Floor>
        <Maker />
        <StartHere />
      </main>
      <Footer ask />
    </>
  );
}
