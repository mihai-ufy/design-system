import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Tabs } from "../../../components/Tabs";
import "./Tabs.css";

const items = [
  { value: "overview", label: "Overview", content: "Overview content." },
  { value: "usage", label: "Usage", content: "Usage content." },
  { value: "settings", label: "Settings", content: "Settings content." },
];
const withDisabled = [...items, { value: "beta", label: "Beta", content: "Beta", disabled: true }];

const props: PropRow[] = [
  ["items", "TabItem[]", "-", "Tabs: { value, label, content?, disabled? }."],
  ["value / defaultValue", "string", "first tab", "Controlled / initial selected tab."],
  ["onChange", "(value: string) => void", "-", "Called when selection changes."],
  ["variant", '"underline" | "secondary"', '"underline"', "Visual style."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Trigger size."],
  ["orientation", '"horizontal" | "vertical"', '"horizontal"', "Layout and arrow-key axis."],
  ["disabled", "boolean", "false", "Disables all tabs."],
  ["aria-label", "string", "-", "Accessible name for the tab list."],
];

const itemsCode = `const items = [
  { value: "overview", label: "Overview", content: "Overview content." },
  { value: "usage", label: "Usage", content: "Usage content." },
  …
];`;

export default function TabsPage() {
  return (
    <PageShell title="Tabs" section="Components" description="Switches between related views within the same context without leaving the page.">
      <Example class="tbs__demo" align="stretch" code={`<Tabs items={items} aria-label="Underline tabs" />`}>
        <Tabs items={items} aria-label="Underline tabs" />
      </Example>

      <Section title="Usage">
        <Code code={`import { Tabs } from "design-system";

${itemsCode}

<Tabs items={items} aria-label="Sections" />`} />
      </Section>

      <Section title="Secondary" description="A filled style for tabs inside cards or toolbars.">
        <Example class="tbs__demo" align="stretch" code={`<Tabs items={items} variant="secondary" aria-label="Secondary tabs" />`}>
          <Tabs items={items} variant="secondary" aria-label="Secondary tabs" />
        </Example>
      </Section>

      <Section title="Sizes">
        <Example class="tbs__demo" layout="column" align="stretch" code={`<Tabs items={items} size="sm" />
<Tabs items={items} size="md" />
<Tabs items={items} size="lg" />`}>
          <For each={["sm", "md", "lg"] as const}>{(s) => (
            <Tabs items={items} size={s} aria-label={`${s} tabs`} />
          )}</For>
        </Example>
      </Section>

      <Section title="Disabled tab" description="Set disabled on an item to skip it.">
        <Example class="tbs__demo" align="stretch" code={`const items = [
  …,
  { value: "beta", label: "Beta", content: "Beta", disabled: true },
];

<Tabs items={items} />`}>
          <Tabs items={withDisabled} aria-label="Tabs with disabled" />
        </Example>
      </Section>

      <Section title="Vertical" description="Stacks the list beside the panel; arrow keys follow the vertical axis.">
        <Example class="tbs__demo" align="stretch" code={`<Tabs items={items} orientation="vertical" aria-label="Vertical tabs" />`}>
          <Tabs items={items} orientation="vertical" aria-label="Vertical tabs" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep labels short (one or two words) and parallel in structure.", "Use tabs for peer views of the same content type."]}
          dont={["Use tabs for step-by-step flows or navigation between pages; use links.", "Nest tabs or use more than about six; consider a menu instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Built on Kobalte: roles tablist, tab and tabpanel with aria-selected and aria-controls.</li>
          <li>Arrow keys move between tabs (axis follows orientation); Home and End jump to ends.</li>
          <li>Focus rings use focus-visible. Provide an aria-label on the list.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
