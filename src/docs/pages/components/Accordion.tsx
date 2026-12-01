import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "../../../components/Accordion";
import "./Accordion.css";

const props = [
  ["Accordion type", '"single" | "multiple"', '"single"', "Whether one or several items can be open at once."],
  ["Accordion collapsible", "boolean", "true", "Single mode only: allow closing the open item."],
  ["Accordion value / defaultValue", "string[]", "-", "Controlled / initial open item values."],
  ["Accordion onValueChange", "(value: string[]) => void", "-", "Called when open items change."],
  ["AccordionItem value", "string", "required", "Unique identifier of the item."],
  ["AccordionItem disabled", "boolean", "false", "Disable a single item."],
  ["class", "string", "-", "Extra class names on every part."],
];

const Items = () => (
  <>
    <AccordionItem value="a"><AccordionTrigger>Is it accessible?</AccordionTrigger><AccordionContent>Yes. It follows the WAI-ARIA accordion pattern.</AccordionContent></AccordionItem>
    <AccordionItem value="b"><AccordionTrigger>Is it themeable?</AccordionTrigger><AccordionContent>Yes. It uses design tokens and works in light and dark.</AccordionContent></AccordionItem>
    <AccordionItem value="c"><AccordionTrigger>Is it animated?</AccordionTrigger><AccordionContent>Yes, and it respects reduced motion.</AccordionContent></AccordionItem>
  </>
);

export default function AccordionPage() {
  return (
    <PageShell title="Accordion" section="Components">
      <div class="acc">
        <p>A vertically stacked set of interactive headings that each reveal a section of content.</p>

        <h2>Single</h2>
        <div class="acc__box"><Accordion defaultValue={["a"]}><Items /></Accordion></div>

        <h2>Multiple</h2>
        <div class="acc__box"><Accordion type="multiple" defaultValue={["a", "b"]}><Items /></Accordion></div>

        <h2>Disabled item</h2>
        <div class="acc__box">
          <Accordion>
            <AccordionItem value="a"><AccordionTrigger>Available</AccordionTrigger><AccordionContent>Content.</AccordionContent></AccordionItem>
            <AccordionItem value="b" disabled><AccordionTrigger>Unavailable</AccordionTrigger><AccordionContent>Hidden.</AccordionContent></AccordionItem>
          </Accordion>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use it for FAQs and settings groups where users scan headings and open only what they need.</li>
          <li>Do keep trigger labels short and descriptive.</li>
          <li>Don't hide content users must see to complete a task.</li>
          <li>Don't use it for a single section; use Collapse instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Each trigger is a button inside a heading with <code>aria-expanded</code> and <code>aria-controls</code>; content is a <code>role="region"</code>.</li>
          <li>Enter/Space toggle; ArrowUp/ArrowDown, Home and End move focus between triggers.</li>
          <li>Disabled items are skipped and not toggleable.</li>
        </ul>
      </div>
    </PageShell>
  );
}
