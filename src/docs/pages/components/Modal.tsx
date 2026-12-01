import { For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { PageShell } from "../../PageShell";
import "./Modal.css";

const props = [
  ["open", "boolean", "required", "Whether the dialog is shown."],
  ["onClose", "() => void", "required", "Called on Escape, backdrop click or the close action."],
  ["title", "string", "required", "Heading, also used as the accessible name."],
  ["description", "JSX.Element", "-", "Optional supporting text, linked with aria-describedby."],
  ["footer", "JSX.Element", "-", "Action area, usually Buttons aligned to the end."],
  ["dismissable", "boolean", "true", "Allow Escape and backdrop click to close."],
  ["children", "JSX.Element", "-", "Body content."],
];

function Mock(p: { title: string; children?: JSX.Element; confirm: string; danger?: boolean; focus?: boolean }) {
  return (
    <div class="mod__stage">
      <div class="mod__dialog" role="presentation">
        <div class="mod__head"><h3>{p.title}</h3></div>
        <div class="mod__body">{p.children}</div>
        <div class="mod__foot">
          <span class="mod__btn">Cancel</span>
          <span class={`mod__btn ${p.danger ? "mod__btn--danger" : "mod__btn--primary"}${p.focus ? " mod__btn--focus" : ""}`}>{p.confirm}</span>
        </div>
      </div>
    </div>
  );
}

export default function ModalPage() {
  return (
    <PageShell title="Modal" section="Components">
      <div class="mod">
        <div class="mod__notice"><p><strong>Planned, not yet implemented.</strong> Modal is listed as planned in the registry and is not exported from the library. Everything below is a proposal, and the mockups are static.</p></div>

        <p>A modal is a dialog that blocks the page to request a decision or short input. Content behind it is inert until the dialog is closed.</p>

        <h2>Anatomy</h2>
        <Mock title="Title" confirm="Confirm" focus>
          <p>Body content explains the decision or holds a short form.</p>
        </Mock>
        <ul>
          <li><strong>Backdrop:</strong> a dimmed layer that covers the page.</li>
          <li><strong>Surface:</strong> the dialog panel, using <code>--ds-surface</code>, <code>--ds-border</code> and <code>--ds-radius-lg</code>.</li>
          <li><strong>Title:</strong> a short heading that names the task.</li>
          <li><strong>Body:</strong> the message or form fields.</li>
          <li><strong>Footer:</strong> actions, with the primary action last.</li>
        </ul>

        <h2>Variants</h2>
        <h3>Confirmation</h3>
        <Mock title="Discard changes?" confirm="Discard" danger>
          <p>Your unsaved edits will be lost. This cannot be undone.</p>
        </Mock>
        <h3>Short form</h3>
        <Mock title="Rename project" confirm="Save">
          <p>Choose a new name for this project.</p>
          <div class="mod__input">Project name</div>
        </Mock>

        <h2>Proposed props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(r) => (
              <tr><td><code>{r[0]}</code></td><td><code>{r[1]}</code></td><td>{r[2]}</td><td>{r[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <div class="mod__dos">
          <div class="mod__do mod__do--yes">
            <h3>Do</h3>
            <ul>
              <li>Use to confirm destructive actions or collect a few fields.</li>
              <li>Name the action on the button, such as "Delete project".</li>
              <li>Keep one clear primary action and a way to cancel.</li>
            </ul>
          </div>
          <div class="mod__do mod__do--no">
            <h3>Don't</h3>
            <ul>
              <li>Interrupt people with non-blocking news; use Toast.</li>
              <li>Put long or multi-step flows in a dialog.</li>
              <li>Open a modal from another modal.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>Use <code>role="dialog"</code> (or <code>alertdialog</code> for destructive confirmations) with <code>aria-modal="true"</code>.</li>
          <li>Label it with <code>aria-labelledby</code> pointing at the title, and use <code>aria-describedby</code> for the description.</li>
          <li>Move focus into the dialog on open, to the first control or the least destructive action.</li>
          <li>Trap Tab and Shift+Tab inside the dialog and make the page behind it inert.</li>
          <li>Close on Escape, and return focus to the element that opened the dialog.</li>
          <li>Lock page scroll while open.</li>
          <li>Show a visible focus ring using <code>--ds-focus</code>, and respect reduced-motion preferences for transitions.</li>
        </ul>

        <h2>Related</h2>
        <p>Button for actions, Toast for non-blocking messages.</p>
      </div>
    </PageShell>
  );
}
