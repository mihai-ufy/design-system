import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Button } from "../../../components/Button";
import { Toaster, toast } from "../../../components/Toast";
import "./Toast.css";

const props = [
  ["title", "JSX.Element", "—", "Short headline of the message."],
  ["description", "JSX.Element", "—", "Supporting detail."],
  ["type", '"default" | "success" | "error" | "info"', '"default"', "Sets the accent color."],
  ["action", "string", "—", "Label of an optional action button."],
  ["onAction", "() => void", "—", "Called when the action is clicked; the toast then dismisses."],
  ["duration", "number", "5000", "Milliseconds before auto-dismiss."],
];

export default function ToastPage() {
  return (
    <PageShell title="Toast" section="Components">
      <div class="tst">
        <p>Toasts show brief, non-blocking feedback about an action. They appear in a corner, dismiss themselves, and never take focus from what the user is doing.</p>
        <Toaster />

        <h2>Default</h2>
        <div class="tst__row">
          <Button variant="secondary" onClick={() => toast.show({ title: "Event created", description: "Monday, January 3rd at 6:00pm" })}>Show toast</Button>
        </div>

        <h2>Types</h2>
        <div class="tst__row">
          <Button variant="secondary" onClick={() => toast.success("Deployment ready")}>Success</Button>
          <Button variant="secondary" onClick={() => toast.error({ title: "Build failed", description: "Check the logs for details." })}>Error</Button>
          <Button variant="secondary" onClick={() => toast.info("A new version is available")}>Info</Button>
        </div>

        <h2>With action</h2>
        <div class="tst__row">
          <Button variant="secondary" onClick={() => toast.show({ title: "Message archived", action: "Undo", onAction: () => toast.success("Restored") })}>Show with action</Button>
        </div>

        <h2>Usage</h2>
        <pre>{`// once, near the app root
<Toaster />

// anywhere
const id = toast.show({ title: "Saved" });
toast.dismiss(id);`}</pre>

        <h2>Props</h2>
        <p>Passed to <code>toast.show</code>, <code>toast.success</code>, <code>toast.error</code> and <code>toast.info</code>. A plain string is shorthand for a title.</p>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(r) => (
              <tr><td><code>{r[0]}</code></td><td><code>{r[1]}</code></td><td>{r[2]}</td><td>{r[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Guidance</h2>
        <div class="tst__do"><strong>Do</strong> keep messages short and confirm the result of an action the user just took.</div>
        <div class="tst__dont"><strong>Don't</strong> use toasts for errors that need a decision, or for critical information; use a modal or inline message.</div>
        <div class="tst__dont"><strong>Don't</strong> stack many toasts at once or rely on the action button as the only way to do something.</div>

        <h2>Accessibility</h2>
        <ul>
          <li>The region is a labelled landmark; toasts are announced politely by screen readers.</li>
          <li>Hovering or focusing a toast pauses its timer. Press <code>F6</code> to jump to the region.</li>
          <li>Toasts can be dismissed with the close button, <code>Escape</code> or a swipe.</li>
          <li>Motion is reduced when the user prefers reduced motion.</li>
        </ul>
      </div>
    </PageShell>
  );
}
