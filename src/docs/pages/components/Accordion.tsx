import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "../../../../packages/core/src/components/Accordion";
import "./Accordion.css";

const accordionProps: PropRow[] = [
  ["type", '"single" | "multiple"', '"single"', "Whether one or several items can be open at once."],
  ["collapsible", "boolean", "true", "Single mode only: allow closing the open item."],
  ["value", "string[]", "-", "Controlled open item values."],
  ["defaultValue", "string[]", "-", "Initially open item values (uncontrolled)."],
  ["onValueChange", "(value: string[]) => void", "-", "Called when open items change."],
  ["class", "string", "-", "Extra class names."],
  ["children", "JSX.Element", "-", "Content."],
];

const itemProps: PropRow[] = [
  ["value", "string", "required", "Unique identifier of the item."],
  ["disabled", "boolean", "false", "Disable a single item."],
  ["class", "string", "-", "Extra class names."],
  ["children", "JSX.Element", "-", "Content."],
];

const partProps: PropRow[] = [
  ["class", "string", "-", "Extra class names."],
  ["children", "JSX.Element", "-", "Content."],
];

const Items = () => (
  <>
    <AccordionItem value="a"><AccordionTrigger>Is it accessible?</AccordionTrigger><AccordionContent>Yes. It follows the WAI-ARIA accordion pattern.</AccordionContent></AccordionItem>
    <AccordionItem value="b"><AccordionTrigger>Is it themeable?</AccordionTrigger><AccordionContent>Yes. It uses design tokens and works in light and dark.</AccordionContent></AccordionItem>
    <AccordionItem value="c"><AccordionTrigger>Is it animated?</AccordionTrigger><AccordionContent>Yes, and it respects reduced motion.</AccordionContent></AccordionItem>
  </>
);

const itemsCode = `<AccordionItem value="a">
  <AccordionTrigger>Is it accessible?</AccordionTrigger>
  <AccordionContent>Yes. It follows the WAI-ARIA accordion pattern.</AccordionContent>
</AccordionItem>
…`;

export default function AccordionPage() {
  return (
    <PageShell title="Accordion" section="Components" description="A vertically stacked set of headings that each reveal a section of content.">
      <Example align="stretch" class="acc__demo" code={`<Accordion defaultValue={["a"]}>
  ${itemsCode.replace(/\n/g, "\n  ")}
</Accordion>`}>
        <Accordion defaultValue={["a"]}><Items /></Accordion>
      </Example>

      <Section title="Usage">
        <Code code={`import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@neaguio/design-system";

<Accordion>
  <AccordionItem value="a">
    <AccordionTrigger>Question</AccordionTrigger>
    <AccordionContent>Answer</AccordionContent>
  </AccordionItem>
</Accordion>`} />
      </Section>

      <Section title="Multiple" description={<>Set <code>type="multiple"</code> to let several items stay open.</>}>
        <Example align="stretch" class="acc__demo" code={`<Accordion type="multiple" defaultValue={["a", "b"]}>
  …
</Accordion>`}>
          <Accordion type="multiple" defaultValue={["a", "b"]}><Items /></Accordion>
        </Example>
      </Section>

      <Section title="Disabled item" description="A disabled item is skipped by the keyboard and cannot be toggled.">
        <Example align="stretch" class="acc__demo" code={`<Accordion>
  <AccordionItem value="a">…</AccordionItem>
  <AccordionItem value="b" disabled>
    <AccordionTrigger>Unavailable</AccordionTrigger>
    <AccordionContent>Hidden.</AccordionContent>
  </AccordionItem>
</Accordion>`}>
          <Accordion>
            <AccordionItem value="a"><AccordionTrigger>Available</AccordionTrigger><AccordionContent>Content.</AccordionContent></AccordionItem>
            <AccordionItem value="b" disabled><AccordionTrigger>Unavailable</AccordionTrigger><AccordionContent>Hidden.</AccordionContent></AccordionItem>
          </Accordion>
        </Example>
      </Section>

      <Section title="Narrow hosts" description="A long unbreakable title or body breaks inside a 200px host instead of pushing the chevron out or spilling past the host.">
        <Example code={`<div style={{ width: "200px" }}>
  <Accordion defaultValue={["a"]}>
    <AccordionItem value="a"><AccordionTrigger>https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb</AccordionTrigger><AccordionContent>Body with a https://example.com/cccccccccccccccccccccccccccccccccccccccc/dddddddddddddddddddddddddddddddddddddddd word.</AccordionContent></AccordionItem>
  </Accordion>
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <Accordion defaultValue={["a"]}>
              <AccordionItem value="a"><AccordionTrigger>https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb</AccordionTrigger><AccordionContent>Body with a https://example.com/cccccccccccccccccccccccccccccccccccccccc/dddddddddddddddddddddddddddddddddddddddd word.</AccordionContent></AccordionItem>
            </Accordion>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for FAQs and settings groups that users scan.", "Keep trigger labels short and descriptive."]}
          dont={["Hide content users must see to complete a task.", "Use it for a single section; use Collapse instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Each trigger is a button inside a heading with <code>aria-expanded</code> and <code>aria-controls</code>; content is a <code>role="region"</code>.</li>
          <li>Enter/Space toggle; ArrowUp/ArrowDown, Home and End move focus between triggers.</li>
          <li>Disabled items are skipped and not toggleable.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Accordion"><PropsTable rows={accordionProps} /></SubSection>
        <SubSection title="AccordionItem"><PropsTable rows={itemProps} /></SubSection>
        <SubSection title="AccordionTrigger, AccordionContent"><PropsTable rows={partProps} /></SubSection>
      </Section>
    </PageShell>
  );
}
