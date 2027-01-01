import { Compare } from "@/components/compare";
import { quoted } from "@/content/site";
import { price } from "@/lib/currency";

// The draft everyone gets and the rush some people buy, so nobody mistakes one for the other. Also on /pricing.
export function DraftOrRush() {
  return (
    <Compare
      a="Every website"
      b={
        <>
          With the rush <span className="whitespace-nowrap text-muted tabular-nums">from {price(quoted.rush)}</span>
        </>
      }
      rows={[
        ["In 24 hours you see", "A draft of your homepage", "A first version of every page"],
        ["The clock starts", "When you've paid the first half", "When you've paid and finished your brief"],
        ["Then", "I design the other pages with your changes", "You change the whole site at once"],
        ["How many", "Always included", "One client a day"],
      ]}
    />
  );
}
