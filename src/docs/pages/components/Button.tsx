import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Button } from "../../../components/Button";
import "./Button.css";

const props = [
  ["variant", `"primary" | "secondary" | "ghost" | "danger"`, "primary", "Visual emphasis."],
  ["size", `"sm" | "md" | "lg"`, "md", "Button size."],
  ["type", `"button" | "submit" | "reset"`, "button", "Native type. Set submit inside forms."],
  ["children", "JSX.Element", "-", "Label content."],
  ["class", "string", "-", "Extra class names, appended to the component classes."],
  ["...rest", "JSX.ButtonHTMLAttributes", "-", "onClick, disabled, aria-* and other native button attributes."],
];

export default function ButtonPage() {
  return (
    <PageShell title="Button" section="Components">
      <div class="btnp">
        <p>A button triggers an action such as saving, submitting or opening a dialog. It renders a native <code>&lt;button&gt;</code>.</p>

        <h2>Import</h2>
        <pre><code>{`import { Button } from "./components/Button";`}</code></pre>

        <h2>Default</h2>
        <div class="btnp__demo"><Button>Save</Button></div>
        <pre><code>{`<Button onClick={save}>Save</Button>`}</code></pre>

        <h2>Variants</h2>
        <p>Use one primary button per view. Danger is for destructive actions.</p>
        <div class="btnp__demo">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </div>
        <pre><code>{`<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="danger">Danger</Button>`}</code></pre>

        <h2>Sizes</h2>
        <div class="btnp__demo">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
        <pre><code>{`<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>`}</code></pre>

        <h2>Disabled</h2>
        <p>Disabled buttons are dimmed and cannot be focused or clicked.</p>
        <div class="btnp__demo">
          <Button disabled>Primary</Button>
          <Button variant="secondary" disabled>Secondary</Button>
          <Button variant="ghost" disabled>Ghost</Button>
          <Button variant="danger" disabled>Danger</Button>
        </div>
        <pre><code>{`<Button disabled>Primary</Button>`}</code></pre>

        <h2>Submit</h2>
        <p>The default <code>type</code> is <code>"button"</code>, so it never submits a form by accident. Set <code>type="submit"</code> for the form's main action.</p>
        <pre><code>{`<form onSubmit={onSubmit}>
  <Button type="submit">Create account</Button>
</form>`}</code></pre>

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
        <div class="btnp__dd">
          <div>
            <h3>Do</h3>
            <ul>
              <li>Start labels with a verb: Save, Delete project.</li>
              <li>Use one primary button per view and secondary or ghost for the rest.</li>
              <li>Use danger for the confirming step of a destructive action.</li>
              <li>Use ghost for low-emphasis toolbar actions.</li>
            </ul>
          </div>
          <div>
            <h3>Don't</h3>
            <ul>
              <li>Don't use a button to navigate to another page. Use a link.</li>
              <li>Don't place several primary buttons side by side.</li>
              <li>Don't use vague labels such as OK or Click here.</li>
              <li>Don't rely on color alone to signal a destructive action.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>It is a native button, so Enter and Space activate it and it is in the tab order.</li>
          <li>A 2px focus ring using <code>--ds-focus</code> shows on keyboard focus.</li>
          <li>Buttons with only an icon need an <code>aria-label</code>.</li>
          <li>Disabled buttons are skipped by keyboard and assistive tech. If users need to know why an action is unavailable, explain it in nearby text.</li>
        </ul>
      </div>
    </PageShell>
  );
}
