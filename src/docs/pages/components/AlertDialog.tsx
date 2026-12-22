import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { AlertDialog } from "../../../../packages/core/src/components/AlertDialog";
import { Button } from "../../../../packages/core/src/components/Button";

const props: PropRow[] = [
  ["title", "JSX.Element", "-", "Dialog title (required). Labels the dialog."],
  ["description", "JSX.Element", "-", "Explains the consequence. Sets aria-describedby."],
  ["trigger", "JSX.Element", "-", "Opens the dialog. A Button (or other control) stays the only tab stop; text is wrapped in a button."],
  ["children", "JSX.Element", "-", "Optional extra content above the buttons."],
  ["variant", '"default" | "danger"', '"default"', "danger styles the action as destructive."],
  ["actionLabel", "JSX.Element", '"Continue"', "Label of the confirming button."],
  ["cancelLabel", "JSX.Element", '"Cancel"', "Label of the dismissing button."],
  ["onAction", "() => void", "-", "Called when the action is chosen; the dialog then closes."],
  ["onCancel", "() => void", "-", "Called when Cancel is chosen; the dialog then closes."],
  ["open", "boolean", "-", "Controlled open state."],
  ["defaultOpen", "boolean", "false", "Initial open state (uncontrolled)."],
  ["onOpenChange", "(open: boolean) => void", "-", "Fires whenever the open state changes."],
  ["class", "string", "-", "Class for the dialog panel."],
];

export default function AlertDialogPage() {
  const [deleted, setDeleted] = createSignal(false);
  return (
    <PageShell title="Alert dialog" section="Components" description="Interrupts the user with a short question that needs an explicit answer: no close button, and the backdrop does not dismiss it.">
      <Example code={`<AlertDialog
  trigger={<Button variant="secondary">Discard draft</Button>}
  title="Discard this draft?"
  description="Your unsaved changes will be lost."
  actionLabel="Discard"
/>`}>
        <AlertDialog
          trigger={<Button variant="secondary">Discard draft</Button>}
          title="Discard this draft?"
          description="Your unsaved changes will be lost."
          actionLabel="Discard"
        />
      </Example>

      <Section title="Usage">
        <Code code={`import { AlertDialog, Button } from "@neaguio/design-system";

<AlertDialog trigger={<Button>Open</Button>} title="Are you sure?" onAction={confirm} />`} />
      </Section>

      <Section title="Destructive" description={<>Use <code>variant="danger"</code> for irreversible actions.</>}>
        <Example code={`<AlertDialog
  trigger={<Button variant="danger">Delete project</Button>}
  title="Are you absolutely sure?"
  description="This action cannot be undone. …"
  variant="danger"
  actionLabel="Delete"
  onAction={() => setDeleted(true)}
/>`}>
          <AlertDialog
            trigger={<Button variant="danger">Delete project</Button>}
            title="Are you absolutely sure?"
            description="This action cannot be undone. The project and all its data will be permanently deleted."
            variant="danger"
            actionLabel="Delete"
            onAction={() => setDeleted(true)}
          />
          <span>{deleted() ? "Project deleted." : "Project exists."}</span>
        </Example>
      </Section>

      <Section title="Long words" description="A title, description or body with a long unbreakable word (a URL, a hash) breaks inside the panel instead of spilling past it, and button labels that do not fit side by side wrap.">
        <Example code={`<AlertDialog trigger={<Button variant="secondary">Open</Button>} title="https://example.com/a-very-long-unbroken-path">…</AlertDialog>`}>
          <AlertDialog
            trigger={<Button variant="secondary">Long words</Button>}
            title="https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
            description="A verylongunbreakablewordthatexceedsthewidthofthemobiledialogpanelwithno spaces at all inside it."
            cancelLabel="Keep my unsaved changes"
            actionLabel="Discard draft permanently"
          >
            <p>Body with a long unbreakable token https://example.com/cccccccccccccccccccccccccccccccccccccccc/dddddddddddddddddddddddddddddddddddddddd end.</p>
          </AlertDialog>
        </Example>
      </Section>

      <Section title="Alert dialog vs Modal" description="Pick by how much the user has to decide.">
        <ul>
          <li><strong>AlertDialog</strong>: confirmation of one decision. <code>role="alertdialog"</code>, no close button, backdrop click ignored, focus starts on Cancel.</li>
          <li><strong>Modal</strong>: general dialog with arbitrary content or forms. <code>role="dialog"</code>, close button, backdrop click and Escape dismiss.</li>
        </ul>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["State the consequence and name the action with a verb (\"Delete\", not \"OK\").", <>Use <code>variant="danger"</code> for irreversible actions.</>]}
          dont={["Use it for forms or rich content; use Modal.", "Use it for non-blocking feedback; use Toast."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Rendered with <code>role="alertdialog"</code>, labelled by the title and described by the description.</li>
          <li>Focus moves to Cancel, the safe choice, and is trapped inside until the dialog closes, then returns to the trigger.</li>
          <li>Escape closes it without calling <code>onCancel</code> (only <code>onOpenChange(false)</code>); clicking outside does nothing.</li>
          <li>Content behind the dialog is inert while it is open.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
