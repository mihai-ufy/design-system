import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Select.css";

const props = [
  ["label", "string", "-", "Visible label. Required for accessibility."],
  ["options", "{ value: string; label: string; disabled?: boolean }[]", "-", "Available choices."],
  ["value", "string", "-", "Selected value (controlled)."],
  ["onChange", "(value: string) => void", "-", "Called when the user picks an option."],
  ["placeholder", "string", "\"Select...\"", "Shown when no value is selected."],
  ["hint", "string", "-", "Helper text below the control."],
  ["error", "string", "-", "Error message. Sets aria-invalid and danger styling."],
  ["disabled", "boolean", "false", "Prevents interaction."],
  ["name", "string", "-", "Form field name, so the value is submitted with a form."],
];

export default function SelectPage() {
  return (
    <PageShell title="Select" section="Components">
      <div class="sel">
        <div class="sel__notice">
          <p><strong>Planned, not yet implemented.</strong> Select is listed as planned in the registry and is not exported from the library. Everything below is a proposal, and the examples are static mockups.</p>
        </div>

        <p>Select lets a person choose one option from a list of fixed choices. It shares the field layout and tokens of TextField.</p>

        <h2>Anatomy</h2>
        <div class="sel__demo">
          <div class="sel__field">
            <span class="sel__label">1. Label</span>
            <div class="sel__trigger"><span>2. Trigger / value</span><span aria-hidden="true">▾</span></div>
            <ul class="sel__list">
              <li>3. Option</li>
              <li data-active>4. Active option</li>
              <li aria-selected="true">5. Selected option</li>
            </ul>
            <span class="sel__hint">6. Hint or error</span>
          </div>
        </div>

        <h2>States</h2>
        <div class="sel__demo">
          <div class="sel__field">
            <span class="sel__label">Role</span>
            <div class="sel__trigger sel__trigger--placeholder"><span>Select...</span><span aria-hidden="true">▾</span></div>
            <span class="sel__hint">Default, empty</span>
          </div>
          <div class="sel__field">
            <span class="sel__label">Role</span>
            <div class="sel__trigger"><span>Editor</span><span aria-hidden="true">▾</span></div>
            <span class="sel__hint">With a value</span>
          </div>
          <div class="sel__field">
            <span class="sel__label">Role</span>
            <div class="sel__trigger sel__trigger--focus"><span>Editor</span><span aria-hidden="true">▾</span></div>
            <span class="sel__hint">Keyboard focus</span>
          </div>
          <div class="sel__field">
            <span class="sel__label">Role</span>
            <div class="sel__trigger sel__trigger--invalid sel__trigger--placeholder"><span>Select...</span><span aria-hidden="true">▾</span></div>
            <span class="sel__error">Choose a role</span>
          </div>
          <div class="sel__field">
            <span class="sel__label">Role</span>
            <div class="sel__trigger sel__trigger--disabled"><span>Viewer</span><span aria-hidden="true">▾</span></div>
            <span class="sel__hint">Disabled</span>
          </div>
        </div>

        <h2>Open list</h2>
        <div class="sel__demo">
          <div class="sel__field">
            <span class="sel__label">Role</span>
            <div class="sel__trigger sel__trigger--focus"><span>Editor</span><span aria-hidden="true">▴</span></div>
            <ul class="sel__list" role="presentation">
              <li>Viewer</li>
              <li data-active>Commenter</li>
              <li aria-selected="true">Editor</li>
              <li>Admin</li>
            </ul>
          </div>
        </div>

        <h2>Proposed props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Proposed usage</h2>
        <pre><code>{`<Select
  label="Role"
  options={roles}
  value={role()}
  onChange={setRole}
  error={err()}
/>`}</code></pre>

        <h2>Usage guidance</h2>
        <div class="sel__cols">
          <div class="sel__do">
            <strong>Do</strong>
            <ul>
              <li>Use for five or more fixed options, such as country, currency or role.</li>
              <li>Always show a visible label.</li>
              <li>Order options logically or alphabetically.</li>
              <li>Explain errors in text, not color alone.</li>
            </ul>
          </div>
          <div class="sel__dont">
            <strong>Don't</strong>
            <ul>
              <li>Use for two or three options. Prefer radios or a Switch.</li>
              <li>Use it to run actions. Use Menu instead.</li>
              <li>Use placeholder text as the label.</li>
              <li>Put long lists without search in a plain Select.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>The simplest robust base is a native <code>select</code> element, which gives keyboard, mobile pickers and form submission for free.</li>
          <li>If a custom list is built, the trigger uses <code>role="combobox"</code> with <code>aria-expanded</code> and <code>aria-controls</code>, and the list uses <code>role="listbox"</code> with <code>role="option"</code> items and <code>aria-selected</code>.</li>
          <li>Keyboard: Enter, Space or Arrow Down opens the list. Arrow keys move the active option, Home and End jump to the ends, Enter selects, Escape closes and returns focus to the trigger.</li>
          <li>The label is associated with the trigger. Hint and error text are linked with <code>aria-describedby</code>, and errors set <code>aria-invalid</code>.</li>
          <li>Focus uses the shared <code>--ds-focus</code> outline. Disabled options are skipped by keyboard navigation but remain readable.</li>
        </ul>

        <h2>Related</h2>
        <p>TextField for free-form input, Menu for lists of actions, Checkbox for multiple selection.</p>
      </div>
    </PageShell>
  );
}
