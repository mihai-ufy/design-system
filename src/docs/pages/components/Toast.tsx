import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Button } from "../../../components/Button";
import { Toaster, toast } from "../../../components/Toast";

const props: PropRow[] = [
  ["title", "JSX.Element", "-", "Short headline of the message."],
  ["description", "JSX.Element", "-", "Supporting detail."],
  ["type", '"default" | "success" | "error" | "info" | "warning"', '"default"', "Sets the accent color."],
  ["action", "string", "-", "Label of an optional action button."],
  ["onAction", "() => void", "-", "Called when the action is clicked; the toast then dismisses."],
  ["duration", "number", "5000", "Milliseconds before auto-dismiss."],
];

export default function ToastPage() {
  return (
    <PageShell title="Toast" section="Components" description="Brief, non-blocking feedback about an action that appears in a corner, dismisses itself and never takes focus.">
      <Toaster />
      <Example code={`<Button variant="secondary" onClick={() => toast.show({
  title: "Event created",
  description: "Monday, January 3rd at 6:00pm",
})}>Show toast</Button>`}>
        <Button variant="secondary" onClick={() => toast.show({ title: "Event created", description: "Monday, January 3rd at 6:00pm" })}>Show toast</Button>
      </Example>

      <Section title="Usage" description="Render one Toaster near the app root, then call toast from anywhere.">
        <Code code={`import { Toaster, toast } from "@mihai-ufy/design-system";

// once, near the app root
<Toaster />

// anywhere
const id = toast.show({ title: "Saved" });
toast.dismiss(id);`} />
      </Section>

      <Section title="Types" description="Shorthand helpers set the accent color; a plain string is a title.">
        <Example code={`<Button variant="secondary" onClick={() => toast.success("Deployment ready")}>Success</Button>
<Button variant="secondary" onClick={() => toast.error({ title: "Build failed", description: "Check the logs for details." })}>Error</Button>
<Button variant="secondary" onClick={() => toast.warning("Usage is at 90% of your plan")}>Warning</Button>
<Button variant="secondary" onClick={() => toast.info("A new version is available")}>Info</Button>`}>
          <Button variant="secondary" onClick={() => toast.success("Deployment ready")}>Success</Button>
          <Button variant="secondary" onClick={() => toast.error({ title: "Build failed", description: "Check the logs for details." })}>Error</Button>
          <Button variant="secondary" onClick={() => toast.warning("Usage is at 90% of your plan")}>Warning</Button>
          <Button variant="secondary" onClick={() => toast.info("A new version is available")}>Info</Button>
        </Example>
      </Section>

      <Section title="With action" description="Offer a single follow-up such as Undo.">
        <Example code={`<Button variant="secondary" onClick={() => toast.show({
  title: "Message archived",
  action: "Undo",
  onAction: () => toast.success("Restored"),
})}>Show with action</Button>`}>
          <Button variant="secondary" onClick={() => toast.show({ title: "Message archived", action: "Undo", onAction: () => toast.success("Restored") })}>Show with action</Button>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep messages short and confirm the result of an action the user just took."]}
          dont={["Use toasts for errors that need a decision, or for critical information; use a modal or inline message.", "Stack many toasts at once or rely on the action button as the only way to do something."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The region is a labelled landmark; toasts are announced politely by screen readers.</li>
          <li>Hovering or focusing a toast pauses its timer. Press <code>F6</code> to jump to the region.</li>
          <li>Toasts can be dismissed with the close button, <code>Escape</code> or a swipe.</li>
          <li>Motion is reduced when the user prefers reduced motion.</li>
        </ul>
      </Section>

      <Section title="API reference" description={<>Options passed to <code>toast.show</code>, <code>toast.success</code>, <code>toast.error</code>, <code>toast.warning</code> and <code>toast.info</code>.</>}>
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
