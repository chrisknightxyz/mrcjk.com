import Image from "next/image";
import { TextLink, WRAP } from "@/components/ui";
import { site, social } from "@/content/site";

// Who you'll work with: a photo, a name and what Chris does.
export function About({ className = "" }: { className?: string }) {
  const linkedin = social.find((s) => s.name === "LinkedIn")!.url;
  return (
    <section id="about" className={`${WRAP} ${className} grid items-center gap-10 lg:grid-cols-2 lg:gap-20`}>
      <div>
        <h2 className="text-[30px] leading-[38px] tracking-[-0.014em] sm:text-[36px] sm:leading-[45px]">
          {site.name} <span className="block text-muted">{site.role}</span>
        </h2>
        <p className="mt-6 max-w-[42ch] text-[17px] leading-7">I design it, write it and build it. You talk to one person, from the first message to launch and after.</p>
        <p className="mt-5">
          <TextLink href={linkedin}>LinkedIn</TextLink>
        </p>
      </div>
      <Image src="/chris-knight-working.jpg" alt="Chris Knight working on a laptop in a café" width={1600} height={1066} sizes="(min-width: 1024px) 600px, 100vw" className="aspect-[3/2] w-full rounded-xl object-cover object-[62%_40%] grayscale" />
    </section>
  );
}
