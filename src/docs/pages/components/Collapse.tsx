import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Collapse, CollapseGroup } from "../../../components/Collapse";

const items = [
  { value: "a", title: "What is a design system?", content: "A shared set of tokens, components and guidelines." },
  { value: "b", title: "Can I use it with Solid?", content: "Yes, every component is built for SolidJS 2.0." },
  { value: "c", title: "Disabled item", content: "Hidden", disabled: true },
];

const collapseProps: PropRow[] = [
  ["title", "JSX.Element", "required", "Trigger label."],
  ["children", "JSX.Element", "-", "Section content."],
  ["open / defaultOpen", "boolean", "-", "Controlled / initial state."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called on toggle."],
  ["disabled", "boolean", "false", "Prevents toggling."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Trigger size."],
  ["class", "string", "-", "Class for the root element."],
];

const groupProps: PropRow[] = [
  ["items", "CollapseGroupItem[]", "required", "Sections: { value, title, content, disabled? }."],
  ["type", '"single" | "multiple"', '"single"', "Whether one or several items can be open."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Trigger size for every item."],
  ["value / defaultValue", "string[]", "-", "Open item values."],
  ["onChange", "(value: string[]) => void", "-", "Called when open items change."],
  ["class", "string", "-", "Class for the root element."],
];

const itemsSnippet = `const items = [
  { value: "a", title: "What is a design system?", content: "…" },
  { value: "b", title: "Can I use it with Solid?", content: "…" },
  { value: "c", title: "Disabled item", content: "…", disabled: true },
];`;

export default function CollapsePage() {
  return (
    <PageShell title="Collapse" section="Components" description="Shows and hides a section of content, keeping dense pages scannable with details one click away.">
      <Example align="stretch" code={`<Collapse title="Release notes">
  Version 2.0 ships with new tokens and components.
</Collapse>`}>
        <Collapse title="Release notes">Version 2.0 ships with new tokens and components.</Collapse>
      </Example>

      <Section title="Usage">
        <Code code={`import { Collapse } from "@neaguio/design-system";

<Collapse title="Details" defaultOpen>Hidden content</Collapse>`} />
      </Section>

      <Section title="Sizes" description={<><code>size</code> sets the trigger height and type size; match it to the surrounding density.</>}>
        <Example align="stretch" code={`<Collapse size="sm" title="Size sm" defaultOpen>…</Collapse>
<Collapse size="md" title="Size md" defaultOpen>…</Collapse>
<Collapse size="lg" title="Size lg" defaultOpen>…</Collapse>`}>
          <For each={["sm", "md", "lg"] as const}>{(s) => (
            <Collapse size={s} title={`Size ${s}`} defaultOpen>Content for the {s} size.</Collapse>
          )}</For>
        </Example>
      </Section>

      <Section title="States" description="Open by default, or disabled.">
        <Example align="stretch" code={`<Collapse title="Open by default" defaultOpen>Initially expanded.</Collapse>
<Collapse title="Disabled" disabled>Not reachable.</Collapse>`}>
          <Collapse title="Open by default" defaultOpen>Initially expanded.</Collapse>
          <Collapse title="Disabled" disabled>Not reachable.</Collapse>
        </Example>
      </Section>

      <Section title="Long words" description="A word that does not fit (a URL in a title or body) breaks inside the section instead of pushing the chevron off or spilling past the border.">
        <Example align="stretch" code={`<Collapse title="https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" defaultOpen>Body with a https://example.com/cccccccccccccccccccccccccccccccccccccccc/dddddddddddddddddddddddddddddddddddddddd word.</Collapse>`}>
          <Collapse title="https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" defaultOpen>Body with a https://example.com/cccccccccccccccccccccccccccccccccccccccc/dddddddddddddddddddddddddddddddddddddddd word.</Collapse>
        </Example>
      </Section>

      <Section title="Accordion (single)" description="Only one item is open at a time.">
        <Example align="stretch" code={`${itemsSnippet}

<CollapseGroup items={items} defaultValue={["a"]} />`}>
          <CollapseGroup items={items} defaultValue={["a"]} />
        </Example>
      </Section>

      <Section title="Accordion (multiple)" description={<>Set <code>type="multiple"</code> to allow several open items.</>}>
        <Example align="stretch" code={`<CollapseGroup type="multiple" items={items} />`}>
          <CollapseGroup type="multiple" items={items} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use clear, short titles that describe the hidden content.", "Use a group when sections are related, like an FAQ."]}
          dont={["Hide critical information or required form fields inside a collapse.", "Nest collapses more than one level deep."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The trigger is a real button with <code>aria-expanded</code> and <code>aria-controls</code>.</li>
          <li>Enter and Space toggle it; in a group, arrow keys, Home and End move focus between triggers.</li>
          <li>Animation is disabled with reduced motion.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Collapse" description="A single collapsible section.">
          <PropsTable rows={collapseProps} />
        </SubSection>
        <SubSection title="CollapseGroup" description="A set of related sections, as an accordion.">
          <PropsTable rows={groupProps} />
        </SubSection>
      </Section>
    </PageShell>
  );
}
