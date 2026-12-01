import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupTextarea, InputGroupText, InputGroupButton } from "../../../components/InputGroup";
import "./InputGroup.css";

const props = [
  ["InputGroup: disabled", "boolean", "false", "Disables the contained controls and dims the group."],
  ["InputGroup: invalid", "boolean", "false", "Danger border and ring; sets aria-invalid on contained input/textarea."],
  ["InputGroupAddon: align", '"start" | "end"', '"start"', "Side of the control the addon sits on. Clicking it focuses the control."],
  ["InputGroupInput / InputGroupTextarea", "native attributes", "-", "Borderless control that fills the group."],
  ["InputGroupText", "span attributes", "-", "Muted static text such as a prefix, unit or character count."],
  ["InputGroupButton", "ButtonProps", 'variant "ghost", size "sm"', "Compact button for use inside an addon."],
  ["class", "string", "-", "Extra class names (all parts)."],
];

export default function InputGroupPage() {
  return (
    <PageShell title="Input group" section="Components">
      <div class="ig">
        <p>InputGroup combines an input or textarea with text, icons and buttons in one bordered field with a shared focus ring.</p>

        <h2>Prefix and suffix</h2>
        <div class="ig__box">
          <InputGroup aria-label="Website">
            <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
            <InputGroupInput placeholder="example.com" aria-label="Domain" />
            <InputGroupAddon align="end"><InputGroupText>.com</InputGroupText></InputGroupAddon>
          </InputGroup>
        </div>

        <h2>With button</h2>
        <div class="ig__box">
          <InputGroup aria-label="Search">
            <InputGroupInput placeholder="Search..." aria-label="Search" />
            <InputGroupAddon align="end"><InputGroupButton>Search</InputGroupButton></InputGroupAddon>
          </InputGroup>
        </div>

        <h2>Textarea</h2>
        <div class="ig__box">
          <InputGroup aria-label="Message">
            <InputGroupTextarea placeholder="Write a message" aria-label="Message" />
            <InputGroupAddon align="end"><InputGroupText>0 / 280</InputGroupText></InputGroupAddon>
          </InputGroup>
        </div>

        <h2>States</h2>
        <div class="ig__box">
          <InputGroup invalid>
            <InputGroupAddon><InputGroupText>@</InputGroupText></InputGroupAddon>
            <InputGroupInput aria-label="Invalid username" value="bad name" />
          </InputGroup>
          <InputGroup disabled>
            <InputGroupAddon><InputGroupText>@</InputGroupText></InputGroupAddon>
            <InputGroupInput aria-label="Disabled username" value="locked" />
          </InputGroup>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Part: prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use it for units, protocols, currency symbols, and inline actions like copy or search.</li>
          <li>Do give the control a label (aria-label or an associated label).</li>
          <li>Don't put long forms or multiple inputs into one group.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The root has <code>role="group"</code>; give it an <code>aria-label</code> when it needs a name.</li>
          <li>Focus ring appears on the group via <code>:focus-within</code>, so keyboard focus is always visible.</li>
          <li>Icon-only <code>InputGroupButton</code> needs an <code>aria-label</code>.</li>
          <li>Invalid state sets <code>aria-invalid</code> on the control; disabled sets the native disabled attribute.</li>
        </ul>
      </div>
    </PageShell>
  );
}
