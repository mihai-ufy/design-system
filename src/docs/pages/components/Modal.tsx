import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Modal } from "../../../components/Modal";
import { Button } from "../../../components/Button";
import "./Modal.css";

const props = [
  ["open / defaultOpen", "boolean", "Controlled / initial open state."],
  ["onOpenChange", "(open: boolean) => void", "Called when the modal opens or closes."],
  ["trigger", "JSX.Element", "Element that opens the modal."],
  ["title", "JSX.Element", "Required. Labels the dialog."],
  ["description", "JSX.Element", "Optional supporting text under the title."],
  ["children", "JSX.Element", "Body content."],
  ["actions", "JSX.Element", "Footer buttons, right-aligned."],
  ["size", '"sm" | "md" | "lg"', "Max width: 360, 480 or 720px. Default md."],
  ["showClose", "boolean", "Corner close button. Default true."],
];

export default function ModalPage() {
  const [open, setOpen] = createSignal(false);
  return (
    <PageShell title="Modal" section="Components">
      <div class="mdl">
        <p>A modal interrupts the page to request a focused decision or input. It traps focus, dims the content behind it, and closes with Escape or a click outside. Built on Kobalte Dialog.</p>

        <h2>Default</h2>
        <div class="mdl__row">
          <Modal
            trigger={<Button>Open modal</Button>}
            title="Edit profile"
            description="Changes are visible to your team."
            actions={<Button variant="ghost" onClick={() => {}}>Cancel</Button>}
          >
            Modal body content goes here.
          </Modal>
        </div>

        <h2>Sizes</h2>
        <div class="mdl__row">
          <For each={["sm", "md", "lg"] as const}>{(s) => (
            <Modal size={s} trigger={<Button variant="secondary">{s}</Button>} title={`Size ${s}`}>
              This modal uses the {s} width.
            </Modal>
          )}</For>
        </div>

        <h2>Controlled with actions</h2>
        <div class="mdl__row">
          <Button variant="danger" onClick={() => setOpen(true)}>Delete project</Button>
          <Modal
            open={open()}
            onOpenChange={setOpen}
            title="Delete project?"
            description="This action cannot be undone."
            size="sm"
            actions={<>
              <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="danger" onClick={() => setOpen(false)}>Delete</Button>
            </>}
          />
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td></tr>}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <div class="mdl__do"><p><strong>Do</strong> keep modals short, with one primary action and a clear Cancel.</p></div>
        <div class="mdl__do"><p><strong>Do</strong> label destructive confirmations with the exact action, such as Delete.</p></div>
        <div class="mdl__dont"><p><strong>Don't</strong> stack modals or use them for content that could live inline.</p></div>
        <div class="mdl__dont"><p><strong>Don't</strong> use generic labels like OK or Yes.</p></div>

        <h2>Accessibility</h2>
        <ul>
          <li>Rendered with <code>role="dialog"</code>, labelled by the title and described by the description.</li>
          <li>Focus moves into the modal on open, is trapped inside, and returns to the trigger on close.</li>
          <li>Escape and the close button dismiss it; page scroll is locked while open.</li>
          <li>Animations are disabled under <code>prefers-reduced-motion</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
