import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Textarea } from "../../../components/Textarea";
import "./Textarea.css";

const props = [
  ["label", "string", "required", "Visible label and accessible name."],
  ["hint / error", "string", "-", "Helper text; error also marks the field invalid."],
  ["value / defaultValue", "string", "-", "Controlled / initial text."],
  ["resize", '"none" | "vertical" | "both"', '"vertical"', "User resize handle."],
  ["autoResize", "boolean", "false", "Grow with content."],
  ["maxLength", "number", "-", "Native limit plus a live counter."],
  ["onChange", "(value: string) => void", "-", "Called on every edit with the new text."],
  ["...rest", "textarea attributes", "-", "rows, placeholder, disabled, name and so on."],
];

export default function TextareaPage() {
  const [text, setText] = createSignal("");
  return (
    <PageShell title="Textarea" section="Components">
      <div class="tap">
        <p>Textarea collects multi-line text such as comments and descriptions. It shares its label, hint and error styling with TextField.</p>

        <h2>Default</h2>
        <div class="tap__row">
          <Textarea label="Comment" placeholder="Write something..." hint={`${text().length} characters`} value={text()} onChange={setText} />
        </div>

        <h2>Counter and auto-resize</h2>
        <div class="tap__row">
          <Textarea label="Bio" maxLength={120} hint="Keep it short." />
          <Textarea label="Notes" autoResize rows={1} placeholder="Grows as you type" />
        </div>

        <h2>Error and disabled</h2>
        <div class="tap__row">
          <Textarea label="Message" error="Message is required." />
          <Textarea label="Locked" disabled defaultValue="Read only for now" />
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
          <li>Do show a counter when there is a hard limit.</li>
          <li>Do size the initial rows to the expected answer length.</li>
          <li>Don't use it for single-line input; use TextField.</li>
          <li>Don't rely on the placeholder instead of a label.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The label is bound with <code>for</code>/<code>id</code>.</li>
          <li>Errors set <code>aria-invalid</code>; hint and error are referenced by <code>aria-describedby</code>.</li>
          <li>The counter is a polite live region.</li>
        </ul>
      </div>
    </PageShell>
  );
}
