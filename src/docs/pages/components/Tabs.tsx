import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Tabs } from "../../../components/Tabs";
import "./Tabs.css";

const items = [
  { value: "overview", label: "Overview", content: "Overview content." },
  { value: "usage", label: "Usage", content: "Usage content." },
  { value: "settings", label: "Settings", content: "Settings content." },
];
const withDisabled = [...items, { value: "beta", label: "Beta", content: "Beta", disabled: true }];

const props = [
  ["items", "TabItem[]", "Tabs: { value, label, content?, disabled? }."],
  ["value / defaultValue", "string", "Controlled / initial selected tab (defaults to first)."],
  ["onChange", "(value: string) => void", "Called when selection changes."],
  ["variant", '"underline" | "secondary"', "Visual style. Default underline."],
  ["size", '"sm" | "md" | "lg"', "Trigger size. Default md."],
  ["orientation", '"horizontal" | "vertical"', "Layout and arrow-key axis."],
  ["disabled", "boolean", "Disables all tabs."],
  ["aria-label", "string", "Accessible name for the tab list."],
];

export default function TabsPage() {
  return (
    <PageShell title="Tabs" section="Components">
      <div class="tbs">
        <p>Tabs switch between related views within the same context without leaving the page.</p>

        <h2>Underline</h2>
        <div class="tbs__demo"><Tabs items={items} aria-label="Underline tabs" /></div>

        <h2>Secondary</h2>
        <div class="tbs__demo"><Tabs items={items} variant="secondary" aria-label="Secondary tabs" /></div>

        <h2>Sizes</h2>
        <div class="tbs__demo">
          <For each={["sm", "md", "lg"] as const}>{(s) => (
            <Tabs items={items} size={s} aria-label={`${s} tabs`} />
          )}</For>
        </div>

        <h2>Disabled tab</h2>
        <div class="tbs__demo"><Tabs items={withDisabled} aria-label="Tabs with disabled" /></div>

        <h2>Vertical</h2>
        <div class="tbs__demo"><Tabs items={items} orientation="vertical" aria-label="Vertical tabs" /></div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Guidance</h2>
        <ul>
          <li>Do keep labels short (one or two words) and parallel in structure.</li>
          <li>Do use tabs for peer views of the same content type.</li>
          <li>Don't use tabs for step-by-step flows or navigation between pages; use links.</li>
          <li>Don't nest tabs or use more than about six; consider a menu instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Built on Kobalte: roles tablist, tab and tabpanel with aria-selected and aria-controls.</li>
          <li>Arrow keys move between tabs (axis follows orientation); Home and End jump to ends.</li>
          <li>Focus rings use focus-visible. Provide an aria-label on the list.</li>
        </ul>
      </div>
    </PageShell>
  );
}
