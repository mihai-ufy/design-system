import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { AlertDialog } from "../../../components/AlertDialog";
import { Button } from "../../../components/Button";
import "./AlertDialog.css";

const props = [
  ["title", "JSX.Element", "-", "Dialog title (required). Labels the dialog."],
  ["description", "JSX.Element", "-", "Explains the consequence. Sets aria-describedby."],
  ["trigger", "JSX.Element", "-", "Element that opens the dialog."],
  ["children", "JSX.Element", "-", "Optional extra content above the buttons."],
  ["variant", '"default" | "danger"', '"default"', "danger styles the action as destructive."],
  ["actionLabel", "JSX.Element", '"Continue"', "Label of the confirming button."],
  ["cancelLabel", "JSX.Element", '"Cancel"', "Label of the dismissing button."],
  ["onAction", "() => void", "-", "Called when the action is chosen; the dialog then closes."],
  ["onCancel", "() => void", "-", "Called when Cancel is chosen; the dialog then closes."],
  ["open / defaultOpen", "boolean", "-", "Controlled / initial open state."],
  ["onOpenChange", "(open: boolean) => void", "-", "Fires whenever the open state changes."],
];

export default function AlertDialogPage() {
  const [deleted, setDeleted] = createSignal(false);
  return (
    <PageShell title="Alert dialog" section="Components">
      <div class="adg">
        <p>Alert dialog interrupts the user with a short question that needs an explicit answer. Unlike Modal, it has no close button and does not close when the backdrop is clicked: the user must choose Cancel or the action (Escape also cancels).</p>

        <h2>Default</h2>
        <div class="adg__row">
          <AlertDialog
            trigger={<Button variant="secondary">Discard draft</Button>}
            title="Discard this draft?"
            description="Your unsaved changes will be lost."
            actionLabel="Discard"
          />
        </div>

        <h2>Destructive</h2>
        <div class="adg__row">
          <AlertDialog
            trigger={<Button variant="danger">Delete project</Button>}
            title="Are you absolutely sure?"
            description="This action cannot be undone. The project and all its data will be permanently deleted."
            variant="danger"
            actionLabel="Delete"
            onAction={() => setDeleted(true)}
          />
          <span>{deleted() ? "Project deleted." : "Project exists."}</span>
        </div>

        <h2>Alert dialog vs Modal</h2>
        <ul>
          <li><strong>AlertDialog</strong>: confirmation of one decision. role="alertdialog", no close button, backdrop click ignored, focus starts on Cancel.</li>
          <li><strong>Modal</strong>: general dialog with arbitrary content or forms. role="dialog", close button, backdrop click and Escape dismiss.</li>
        </ul>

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
          <li>Do state the consequence in the description and name the action with a verb ("Delete", not "OK").</li>
          <li>Do use variant="danger" for irreversible actions.</li>
          <li>Don't use it for forms or rich content; use Modal.</li>
          <li>Don't use it for non-blocking feedback; use Toast.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Rendered with <code>role="alertdialog"</code>, labelled by the title and described by the description.</li>
          <li>Focus moves to Cancel, the safe choice, and is trapped inside until the dialog closes, then returns to the trigger.</li>
          <li>Escape cancels; clicking outside does nothing.</li>
          <li>Content behind the dialog is inert while it is open.</li>
        </ul>
      </div>
    </PageShell>
  );
}
