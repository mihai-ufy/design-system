import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Tabs } from "../../../../packages/core/src/components/Tabs";

const items = [
  { value: "overview", label: "Overview", content: "Traffic, deployments and alerts for this project at a glance." },
  { value: "usage", label: "Usage", content: "Requests, bandwidth and build minutes for the current billing period." },
  { value: "settings", label: "Settings", content: "Domains, environment variables and team access." },
];
const withDisabled = [...items, { value: "beta", label: "Beta", content: "Beta features.", disabled: true }];

const props: PropRow[] = [
  ["items", "TabItem[]", "-", "Tabs: { value, label, content?, disabled? }. Non-arrays read as no tabs; entries without a usable value or label, and duplicates, drop out. With no content on any item only the tab strip renders."],
  ["value", "string", "-", "Selected tab (controlled). A blank or non-string value reads as uncontrolled."],
  ["defaultValue", "string", "first tab", "Initially selected tab when uncontrolled. A blank or non-string value reads as the first tab."],
  ["onChange", "(value: string) => void", "-", "Called when selection changes. Only a function counts."],
  ["variant", '"underline" | "secondary"', '"underline"', "Visual style. An unknown variant reads as \"underline\"."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Trigger size. An unknown size reads as \"md\"."],
  ["orientation", '"horizontal" | "vertical"', '"horizontal"', "Layout and arrow-key axis. An unknown orientation reads as \"horizontal\"."],
  ["disabled", "boolean", "false", "Disables all tabs. Only boolean `true` counts."],
  ["aria-label", "string", "-", "Accessible name for the tab list. A blank or non-string name draws no attribute."],
  ["class", "string", "-", "Extra class on the root. Only a non-blank string counts."],
];

const itemsCode = `const items = [
  { value: "overview", label: "Overview", content: "Traffic, deployments and alerts…" },
  { value: "usage", label: "Usage", content: "Requests, bandwidth and build minutes…" },
  …
];`;

export default function TabsPage() {
  return (
    <PageShell title="Tabs" section="Components" description="Switches between related views within the same context without leaving the page.">
      <Example class="tbs__demo" align="stretch" code={`<Tabs items={items} aria-label="Underline tabs" />`}>
        <Tabs items={items} aria-label="Underline tabs" />
      </Example>

      <Section title="Usage">
        <Code code={`import { Tabs } from "@neaguio/design-system";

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

      <Section title="Many and long labels" description="More tabs than fit, or a label that is one long word, scroll inside the tab list instead of pushing the rest of the page sideways; a long word in a panel breaks inside the panel.">
        <Example align="stretch" code={`<Tabs items={[
  { value: "overview", label: "Overview", content: "…" },
  …
  { value: "webhooks", label: "https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", content: "…" },
]} aria-label="Many tabs" />`}>
          <Tabs items={[
            { value: "overview", label: "Overview", content: "Traffic, deployments and alerts for this project at a glance." },
            { value: "usage", label: "Usage", content: "Requests, bandwidth and build minutes for the current billing period." },
            { value: "settings", label: "Settings", content: "Domains, environment variables and team access." },
            { value: "billing", label: "Billing and invoices", content: "Invoices and payment methods." },
            { value: "members", label: "Team members", content: "Who has access to this project." },
            { value: "security", label: "Security policies", content: "Sessions, tokens and audit log." },
            { value: "webhooks", label: "https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", content: "Open https://example.com/cccccccccccccccccccccccccccccccccccccccc/dddddddddddddddddddddddddddddddddddddddd for the delivery log." },
          ]} aria-label="Many tabs" />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a 160px host the horizontal strip scrolls inside itself and a vertical trigger wraps its label, instead of pushing the page sideways.">
        <Example layout="column" align="stretch" code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Tabs items={[
    { value: "overview", label: "Overview", content: "Traffic, deployments and alerts." },
    { value: "supercalifragilisticexpialidocious", label: "supercalifragilisticexpialidocious", content: "Open https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa for the log." },
  ]} aria-label="Narrow horizontal tabs" />
  <Tabs items={[
    { value: "overview", label: "Overview", content: "Traffic, deployments and alerts." },
    { value: "supercalifragilisticexpialidocious", label: "supercalifragilisticexpialidocious", content: "Open https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa for the log." },
  ]} orientation="vertical" aria-label="Narrow vertical tabs" />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Tabs items={[
              { value: "overview", label: "Overview", content: "Traffic, deployments and alerts." },
              { value: "supercalifragilisticexpialidocious", label: "supercalifragilisticexpialidocious", content: "Open https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa for the log." },
            ]} aria-label="Narrow horizontal tabs" />
            <Tabs items={[
              { value: "overview", label: "Overview", content: "Traffic, deployments and alerts." },
              { value: "supercalifragilisticexpialidocious", label: "supercalifragilisticexpialidocious", content: "Open https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa for the log." },
            ]} orientation="vertical" aria-label="Narrow vertical tabs" />
          </div>
        </Example>
      </Section>

      <Section title="Disabled tab" description={<>Set <code>disabled</code> on an item to skip it.</>}>
        <Example class="tbs__demo" align="stretch" code={`const items = [
  …,
  { value: "beta", label: "Beta", content: "Beta features.", disabled: true },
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
          <li>Roles <code>tablist</code>, <code>tab</code> and <code>tabpanel</code> with <code>aria-selected</code> and <code>aria-controls</code>; only the selected tab is a tab stop, and arrow keys (mirrored in RTL), Home and End select.</li>
          <li>Arrow keys move between tabs (the axis follows <code>orientation</code>); Home and End jump to the ends.</li>
          <li>Focus rings appear on keyboard focus only. Give the list an <code>aria-label</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
