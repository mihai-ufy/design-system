import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { KeyboardInput } from "../../../components/KeyboardInput";
import "./KeyboardInput.css";

const props = [
  ["keys", "string[]", "-", "Renders one keycap per key; overrides children."],
  ["size", "\"sm\" | \"md\"", "\"md\"", "Keycap size."],
  ["class", "string", "-", "Extra class names."],
];

export default function KeyboardInputPage() {
  return (
    <PageShell title="KeyboardInput" section="Components">
      <div class="kbd">
        <p>KeyboardInput renders a key or shortcut as a keycap.</p>
        <h2>Examples</h2>
        <div class="kbd__row">
          <KeyboardInput>Esc</KeyboardInput>
          <KeyboardInput keys={["⌘", "K"]} />
          <KeyboardInput size="sm" keys={["Ctrl", "Shift", "P"]} />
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
          <li>Do show platform-appropriate keys.</li>
          <li>Don't use it for clickable buttons; it is not interactive.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Uses the semantic <code>kbd</code> element.</li>
          <li>Prefer words like "Command" in surrounding text when symbols may be unclear.</li>
        </ul>
      </div>
    </PageShell>
  );
}
