import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Collapse, CollapseGroup } from "../../../components/Collapse";
import "./Collapse.css";

const items = [
  { value: "a", title: "What is a design system?", content: "A shared set of tokens, components and guidelines." },
  { value: "b", title: "Can I use it with Solid?", content: "Yes, every component is built for SolidJS 2.0." },
  { value: "c", title: "Disabled item", content: "Hidden", disabled: true },
];

const props = [
  ["Collapse.title", "JSX.Element", "Trigger label"],
  ["Collapse.open / defaultOpen", "boolean", "Controlled / initial state"],
  ["Collapse.onOpenChange", "(open: boolean) => void", "Called on toggle"],
  ["Collapse.disabled", "boolean", "Prevents toggling"],
  ["Collapse.size", "'sm' | 'md' | 'lg'", "Default 'md'"],
  ["CollapseGroup.items", "{ value, title, content, disabled? }[]", "Sections"],
  ["CollapseGroup.type", "'single' | 'multiple'", "Default 'single'"],
  ["CollapseGroup.value / defaultValue", "string[]", "Open item values"],
  ["CollapseGroup.onChange", "(value: string[]) => void", "Called when open items change"],
];

export default function CollapsePage() {
  return (
    <PageShell title="Collapse" section="Components">
      <div class="col">
        <p>Collapse shows and hides a section of content. Use it to keep dense pages scannable while leaving details one click away.</p>

        <h2>Default</h2>
        <div class="col__demo">
          <Collapse title="Release notes">Version 2.0 ships with new tokens and components.</Collapse>
        </div>

        <h2>Sizes</h2>
        <div class="col__demo">
          <For each={["sm", "md", "lg"] as const}>{(s) => (
            <Collapse size={s} title={`Size ${s}`} defaultOpen>Content for the {s} size.</Collapse>
          )}</For>
        </div>

        <h2>States</h2>
        <div class="col__demo">
          <Collapse title="Open by default" defaultOpen>Initially expanded.</Collapse>
          <Collapse title="Disabled" disabled>Not reachable.</Collapse>
        </div>

        <h2>Accordion (single)</h2>
        <p>Only one item is open at a time.</p>
        <div class="col__demo"><CollapseGroup items={items} defaultValue={["a"]} /></div>

        <h2>Accordion (multiple)</h2>
        <div class="col__demo"><CollapseGroup type="multiple" items={items} /></div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td></tr>}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do: use clear, short titles that describe the hidden content.</li>
          <li>Do: use a group when sections are related, like an FAQ.</li>
          <li>Don't: hide critical information or required form fields inside a collapse.</li>
          <li>Don't: nest collapses more than one level deep.</li>
        </ul>

        <h2>Accessibility</h2>
        <p>The trigger is a real button with <code>aria-expanded</code> and <code>aria-controls</code>. Enter and Space toggle it; in a group, arrow keys, Home and End move focus between triggers. Animation is disabled with reduced motion.</p>
      </div>
    </PageShell>
  );
}
