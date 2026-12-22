import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Modal } from "../../../../packages/core/src/components/Modal";
import { Button } from "../../../../packages/core/src/components/Button";
import { TextField } from "../../../../packages/core/src/components/TextField";

const props: PropRow[] = [
  ["open", "boolean", "-", "Controlled open state."],
  ["defaultOpen", "boolean", "false", "Initial open state."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called when the modal opens or closes."],
  ["trigger", "JSX.Element", "-", "Opens the modal. A Button (or other control) stays the only tab stop; text is wrapped in a button."],
  ["title", "JSX.Element", "-", "Required. Labels the dialog."],
  ["description", "JSX.Element", "-", "Optional supporting text under the title."],
  ["children", "JSX.Element", "-", "Body content."],
  ["actions", "JSX.Element", "-", "Footer buttons, right-aligned."],
  ["onSubmit", "(e: SubmitEvent) => void", "-", "Wraps body and actions in one form: a type=\"submit\" action submits the body's fields. Default submission is prevented."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Max width: 360, 480 or 720px."],
  ["showClose", "boolean", "true", "Corner close button."],
  ["class", "string", "-", "Class for the dialog panel."],
];

export default function ModalPage() {
  const [open, setOpen] = createSignal(false);
  const [heroOpen, setHeroOpen] = createSignal(false);
  const [formOpen, setFormOpen] = createSignal(false);
  return (
    <PageShell title="Modal" section="Components" description="Interrupts the page to request a focused decision or input; it traps focus, dims the content behind it and closes with Escape or a click outside.">
      <Example code={`const [open, setOpen] = createSignal(false);

<Modal
  open={open()}
  onOpenChange={setOpen}
  trigger={<Button>Open modal</Button>}
  title="Edit profile"
  description="Changes are visible to your team."
  actions={<Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>}
>
  Modal body content goes here.
</Modal>`}>
        <Modal
          open={heroOpen()}
          onOpenChange={setHeroOpen}
          trigger={<Button>Open modal</Button>}
          title="Edit profile"
          description="Changes are visible to your team."
          actions={<Button variant="ghost" onClick={() => setHeroOpen(false)}>Cancel</Button>}
        >
          Modal body content goes here.
        </Modal>
      </Example>

      <Section title="Usage">
        <Code code={`import { Modal, Button } from "@neaguio/design-system";

<Modal trigger={<Button>Open</Button>} title="Title">
  Body
</Modal>`} />
      </Section>

      <Section title="Sizes" description="sm, md and lg set the maximum width to 360, 480 or 720px.">
        <Example code={`<Modal size="sm" trigger={<Button variant="secondary">sm</Button>} title="Size sm">…</Modal>
<Modal size="md" trigger={<Button variant="secondary">md</Button>} title="Size md">…</Modal>
<Modal size="lg" trigger={<Button variant="secondary">lg</Button>} title="Size lg">…</Modal>`}>
          <For each={["sm", "md", "lg"] as const}>{(s) => (
            <Modal size={s} trigger={<Button variant="secondary">{s}</Button>} title={`Size ${s}`}>
              This modal uses the {s} width.
            </Modal>
          )}</For>
        </Example>
      </Section>

      <Section title="Controlled with actions" description="Pass open and onOpenChange to drive the modal from your own state.">
        <Example code={`const [open, setOpen] = createSignal(false);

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
/>`}>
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
        </Example>
      </Section>

      <Section title="Form" description="With onSubmit, body and actions share one form: a submit button in actions (or Enter in a field) submits it.">
        <Example code={`const [open, setOpen] = createSignal(false);

<Modal
  open={open()}
  onOpenChange={setOpen}
  trigger={<Button>Rename</Button>}
  title="Rename project"
  onSubmit={(e) => { save(new FormData(e.currentTarget as HTMLFormElement)); setOpen(false); }}
  actions={<Button type="submit">Save</Button>}
>
  <TextField name="name" label="Name" />
</Modal>`}>
          <Modal
            open={formOpen()}
            onOpenChange={setFormOpen}
            trigger={<Button>Rename</Button>}
            title="Rename project"
            onSubmit={() => setFormOpen(false)}
            actions={<Button type="submit">Save</Button>}
          >
            <TextField name="name" label="Name" />
          </Modal>
        </Example>
      </Section>

      <Section title="Long words" description="A title, description or body with a long unbreakable word (a URL, a hash) breaks inside the panel instead of spilling past it.">
        <Example code={`<Modal size="sm" trigger={<Button variant="secondary">Open</Button>} title="https://example.com/a-very-long-unbroken-path">…</Modal>`}>
          <Modal size="sm" trigger={<Button variant="secondary">Long word</Button>} title="https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" description="A verylongunbreakablewordthatexceedsthewidthofthemobilemodalpanelwithno spaces at all inside it.">
            <p>Body with a long unbreakable token https://example.com/cccccccccccccccccccccccccccccccccccccccc/dddddddddddddddddddddddddddddddddddddddd end.</p>
          </Modal>
        </Example>
      </Section>


      <Section title="Many actions" description="The footer wraps, so long action labels stack inside a small panel instead of crushing each other.">
        <Example code={`<Modal size="sm" trigger={<Button variant="secondary">Open</Button>} title="Publish changes"
  actions={<>
    <Button variant="secondary">Save as a draft for later</Button>
    <Button>Publish this change now</Button>
  </>} />`}>
          <Modal size="sm" trigger={<Button variant="secondary">Many actions</Button>} title="Publish changes"
            actions={<>
              <Button variant="secondary">Save as a draft for later</Button>
              <Button>Publish this change now</Button>
            </>} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep modals short, with one primary action and a clear Cancel.", "Label destructive confirmations with the exact action, such as Delete."]}
          dont={["Stack modals or use them for content that could live inline.", "Use generic labels like OK or Yes."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Rendered with <code>role="dialog"</code>, labelled by the title and described by the description.</li>
          <li>Focus moves into the modal on open, is trapped inside, and returns to the trigger on close.</li>
          <li>Escape and the close button dismiss it; page scroll is locked while open.</li>
          <li>Animations are disabled under <code>prefers-reduced-motion</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
