import { For } from "solid-js";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Text } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "FAQ accordion", category: "Marketing", description: "Frequently asked questions in a single-open accordion.", height: 520 };

const faqs = [
  ["Can I try it before I pay?", "Yes. Every paid plan includes a 14-day free trial with full access and no credit card required."],
  ["How does billing work?", "You are billed monthly or yearly at the start of each cycle. Yearly plans save 20%."],
  ["Can I change or cancel my plan?", "Anytime. Upgrades apply immediately and downgrades take effect at the end of the billing period."],
  ["Do you offer discounts for nonprofits?", "We offer 50% off for registered nonprofits and open-source projects. Contact our sales team to apply."],
  ["Where is my data stored?", "Data is stored in SOC 2 certified data centers. Enterprise customers can choose their region."],
];

export default function Mkt05() {
  return (
    <div style={{ padding: "var(--ds-space-8) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg)", "min-height": "100%", "box-sizing": "border-box" }}>
      <div style={{ "max-width": "680px", margin: "0 auto" }}>
        <h2 style={{ margin: "0 0 var(--ds-space-2)", "text-align": "center", color: "var(--ds-text)", "font-size": "clamp(1.5rem, 6cqi, 2rem)" }}>Frequently asked questions</h2>
        <Text color="muted" style={{ margin: "0 0 var(--ds-space-6)", "text-align": "center" }}>Can't find the answer? Reach out to our support team.</Text>
        <Accordion type="single" defaultValue={["q0"]}>
          <For each={faqs}>{(f, i) => (
            <AccordionItem value={`q${i()}`}>
              <AccordionTrigger>{f[0]}</AccordionTrigger>
              <AccordionContent>{f[1]}</AccordionContent>
            </AccordionItem>
          )}</For>
        </Accordion>
      </div>
    </div>
  );
}
