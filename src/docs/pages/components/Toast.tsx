import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Button } from "../../../../packages/core/src/components/Button";
import { Toaster, toast } from "../../../../packages/core/src/components/Toast";

const props: PropRow[] = [
  ["title", "JSX.Element", "-", "Short headline of the message."],
  ["description", "JSX.Element", "-", "Supporting detail."],
  ["type", '"default" | "success" | "error" | "info" | "warning"', '"default"', "Sets the accent color."],
  ["action", "string", "-", "Label of an optional action button."],
  ["onAction", "() => void", "-", "Called when the action is clicked; the toast then dismisses."],
  ["duration", "number", "5000", <>Milliseconds before auto-dismiss; <code>Infinity</code> keeps the toast until it is dismissed.</>],
];

const toasterProps: PropRow[] = [
  ["class", "string", "-", "Extra class on the fixed region."],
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
        <Code code={`import { Toaster, toast } from "@neaguio/design-system";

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

      <Section title="Long text" description="Unbreakable words break inside the toast, and a long action label wraps inside its button.">
        <Example code={`<Button variant="secondary" onClick={() => toast.show({
  title: "https://example.com/reports/quarterly-earnings-summary.pdf",
  description: "Download started for a file named " + "download-2026-12-20".repeat(3) + ".zip",
  action: "Open the download folder",
  duration: Infinity,
})}>Show long toast</Button>`}>
          <Button variant="secondary" onClick={() => toast.show({ title: "https://example.com/reports/quarterly-earnings-summary.pdf", description: `Download started for a file named ${"download-2026-12-20".repeat(3)}.zip`, action: "Open the download folder", duration: Infinity })}>Show long toast</Button>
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
          <li>The region is a labelled landmark; screen readers announce toasts as they appear.</li>
          <li>While the pointer is over the toasts, focus is in them or the window is in the background, every timer pauses, then resumes with the time it had left. Press <code>Alt+T</code> to jump to the toasts.</li>
          <li>Toasts can be dismissed with the close button, <code>Escape</code> while focus is in one, or a swipe in the reading direction.</li>
          <li>Motion is reduced when the user prefers reduced motion.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="toast" description={<>Options passed to <code>toast.show</code>, <code>toast.success</code>, <code>toast.error</code>, <code>toast.warning</code> and <code>toast.info</code> (a string is the title); each returns an id for <code>toast.dismiss(id)</code>, and <code>toast.clear()</code> removes every toast. Five show at once; the rest wait in order.</>}>
          <PropsTable rows={props} />
        </SubSection>
        <SubSection title="Toaster">
          <PropsTable rows={toasterProps} />
        </SubSection>
      </Section>
    </PageShell>
  );
}
