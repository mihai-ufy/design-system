import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Choicebox } from "../../../components/Choicebox";
import "./Choicebox.css";

const opts = [
  { value: "hobby", label: "Hobby", description: "For personal projects." },
  { value: "pro", label: "Pro", description: "For teams shipping to production." },
  { value: "ent", label: "Enterprise", description: "Contact sales.", disabled: true },
];

const props = [
  ["options", "ChoiceboxOption[]", "required", "Items with value, label, description and disabled."],
  ["label", "JSX.Element", "-", "Group label and accessible name."],
  ["value / defaultValue", "string[]", "[]", "Selected values; single mode holds at most one."],
  ["multiple", "boolean", "false", "Checkbox behavior instead of radio."],
  ["disabled", "boolean", "false", "Disables every card."],
  ["name", "string", "generated", "Form field name."],
  ["onChange", "(value: string[]) => void", "-", "Called when the selection changes."],
];

export default function ChoiceboxPage() {
  const [v, setV] = createSignal<string[]>(["pro"]);
  return (
    <PageShell title="Choicebox" section="Components">
      <div class="cbp">
        <p>Choicebox presents options as large selectable cards with a title and description, for choices that need explaining.</p>

        <h2>Single choice</h2>
        <div class="cbp__row"><Choicebox label="Plan" options={opts} value={v()} onChange={setV} /></div>

        <h2>Multiple choice</h2>
        <div class="cbp__row">
          <Choicebox multiple label="Add-ons" defaultValue={["a"]}
            options={[{ value: "a", label: "Analytics" }, { value: "b", label: "Backups", description: "Daily snapshots." }]} />
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do keep descriptions to one short line.</li>
          <li>Do use it for a few high-impact choices such as plans.</li>
          <li>Don't mix single and multiple choice in one group.</li>
          <li>Don't use it for long lists; use Select or Combobox.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Each card wraps a native radio or checkbox, so the entire card is the click target.</li>
          <li>Group uses <code>radiogroup</code> or <code>group</code> labelled by the label.</li>
          <li>Selection is conveyed by state and border, not color alone; the focus ring surrounds the card.</li>
        </ul>
      </div>
    </PageShell>
  );
}
