import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Collapse.css";

const props = [
  ["title", "JSX.Element", "required", "Content of the trigger button."],
  ["open", "boolean", "-", "Controlled expanded state."],
  ["defaultOpen", "boolean", "false", "Initial state when uncontrolled."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called when the user toggles the section."],
  ["disabled", "boolean", "false", "Prevents toggling."],
  ["children", "JSX.Element", "-", "Panel content."],
];

function Item(p: { title: string; open?: boolean; focus?: boolean; disabled?: boolean; body?: string }) {
  return (
    <div class="col__item">
      <div class={`col__trigger${p.focus ? " col__trigger--focus" : ""}${p.disabled ? " col__trigger--disabled" : ""}`}>
        <span>{p.title}</span>
        <span class="col__chev">{p.open ? "▲" : "▼"}</span>
      </div>
      {p.open && <div class="col__panel">{p.body}</div>}
    </div>
  );
}

export default function CollapsePage() {
  return (
    <PageShell title="Collapse" section="Components">
      <div class="col">
        <div class="col__notice"><p><strong>Planned, not yet implemented.</strong> Collapse is listed as planned in the registry and is not exported from the library. Everything below is a proposal, and the mockups are static.</p></div>

        <p>Collapse is an expandable section (accordion) that hides secondary content behind a trigger so people can reveal it when needed.</p>

        <h2>Anatomy</h2>
        <div class="col__mock">
          <Item title="Trigger with title and indicator" open body="Panel: content shown while the section is expanded." />
          <Item title="A second, collapsed section" />
        </div>
        <ul>
          <li><strong>Trigger:</strong> a full-width button holding the title.</li>
          <li><strong>Indicator:</strong> a chevron that shows the current state.</li>
          <li><strong>Panel:</strong> the content region, hidden when collapsed.</li>
        </ul>

        <h2>States</h2>
        <div class="col__mock">
          <Item title="Collapsed" />
          <Item title="Expanded" open body="Content is visible." />
          <Item title="Focused" focus />
          <Item title="Disabled" disabled />
        </div>

        <h2>Proposed props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(r) => (
              <tr><td><code>{r[0]}</code></td><td><code>{r[1]}</code></td><td>{r[2]}</td><td>{r[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Groups</h2>
        <p>Several Collapse sections stacked in a shared container behave as an accordion. A group could optionally allow only one section open at a time. Each section is independent by default.</p>

        <h2>Usage</h2>
        <div class="col__dos">
          <div class="col__do col__do--yes">
            <h3>Do</h3>
            <ul>
              <li>Use for progressive disclosure, FAQs and advanced settings.</li>
              <li>Write short titles that describe what is inside.</li>
              <li>Keep the first, most important content visible.</li>
            </ul>
          </div>
          <div class="col__do col__do--no">
            <h3>Don't</h3>
            <ul>
              <li>Hide content people need to complete the main task.</li>
              <li>Switch between peer views; use Tabs instead.</li>
              <li>Nest sections more than one level deep.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>The trigger must be a real <code>button</code> so it works with Enter and Space.</li>
          <li>Set <code>aria-expanded</code> on the trigger and link it to the panel with <code>aria-controls</code>.</li>
          <li>Give the panel <code>role="region"</code> and <code>aria-labelledby</code> pointing at the trigger when the panel is a landmark-worthy section.</li>
          <li>Show a visible focus ring using <code>--ds-focus</code>.</li>
          <li>The indicator is decorative and hidden from assistive tech; state is conveyed by <code>aria-expanded</code>.</li>
          <li>Collapsed content must be removed from the tab order and accessibility tree.</li>
          <li>Respect reduced-motion preferences when animating height.</li>
        </ul>

        <h2>Related</h2>
        <p>Card for grouped content, Tabs for peer views.</p>
      </div>
    </PageShell>
  );
}
