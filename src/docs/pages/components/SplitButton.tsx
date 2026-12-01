import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { SplitButton } from "../../../components/SplitButton";
import "./SplitButton.css";

const items = [{ label: "Publish and share" }, { label: "Schedule..." }, { type: "separator" as const }, { label: "Save as draft" }];

const props = [
  ['items', 'MenuEntry[]', 'required', 'Dropdown entries (same shape as Menu).'],
  ['menuLabel', 'string', '\'More actions\'', 'Accessible name of the toggle.'],
  ['variant', '\'primary\' | \'secondary\' | \'ghost\' | \'danger\'', '\'primary\'', 'Button style.'],
  ['size', '\'sm\' | \'md\' | \'lg\'', '\'md\'', 'Button size.'],
  ['...ButtonProps', '-', '-', 'Other Button props apply to the main button.'],
];

export default function SplitButtonPage() {
  return (
    <PageShell title="Split button" section="Components">
      <div class="spl">
        <p>SplitButton pairs a primary action with a dropdown of related alternatives.</p>
        <h2>Variants</h2>
        <div class="spl__row">
          <SplitButton onClick={() => {}} items={items}>Publish</SplitButton>
          <SplitButton variant="secondary" items={items}>Publish</SplitButton>
          <SplitButton size="sm" items={items}>Small</SplitButton>
          <SplitButton disabled items={items}>Disabled</SplitButton>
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
          <li>Do make the most common action the main button.</li>
          <li>Don't put unrelated actions in the dropdown.</li>
          <li>Don't use it with only one alternative; use two buttons.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Two separate buttons: the main action and a menu toggle labelled by <code>menuLabel</code>.</li>
          <li>The menu supports arrow keys, Enter and Escape and returns focus to the toggle.</li>
        </ul>
      </div>
    </PageShell>
  );
}
