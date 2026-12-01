import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Tabs.css";

const props = [
  ["value", "string", "Id of the selected tab (controlled)."],
  ["defaultValue", "string", "Initially selected tab (uncontrolled). Defaults to the first enabled tab."],
  ["onChange", "(value: string) => void", "Called when the user selects a tab."],
  ["variant", '"line" | "pill"', 'Visual style of the tab list. Defaults to "line".'],
  ["activation", '"automatic" | "manual"', 'Whether arrow keys select immediately or only move focus. Defaults to "automatic".'],
  ["Tab value", "string", "Unique id linking a tab to its panel."],
  ["Tab disabled", "boolean", "Prevents selection and is skipped by keyboard navigation."],
];

function Mock(p: { variant?: "pill"; focus?: boolean }) {
  return (
    <div class="tabs-doc__mock">
      <div class={`tabs-doc__list${p.variant ? " tabs-doc__list--pill" : ""}`}>
        <span class="tabs-doc__tab tabs-doc__tab--active">Overview</span>
        <span class={`tabs-doc__tab${p.focus ? " tabs-doc__tab--focus" : ""}`}>Members</span>
        <span class="tabs-doc__tab tabs-doc__tab--disabled">Billing</span>
      </div>
      <div class="tabs-doc__panel">Content of the selected tab.</div>
    </div>
  );
}

export default function TabsPage() {
  return (
    <PageShell title="Tabs" section="Components">
      <div class="tabs-doc">
        <div class="tabs-doc__notice"><p><strong>Planned, not yet implemented.</strong> Tabs is listed as planned in the registry and has no component in this codebase yet. Everything below is a proposal, and the mockups are static HTML.</p></div>

        <p>Tabs switch between related views of the same content without leaving the page. Only one panel is visible at a time.</p>

        <h2>Anatomy</h2>
        <Mock />
        <ol>
          <li>Tab list: the row that holds all tabs.</li>
          <li>Tab: a single label. One is selected at a time and marked with an indicator.</li>
          <li>Panel: the content for the selected tab.</li>
        </ol>

        <h2>Variants</h2>
        <h3>Line (default)</h3>
        <Mock />
        <h3>Pill</h3>
        <Mock variant="pill" />

        <h2>States</h2>
        <p>Selected, default, keyboard focus (Members below) and disabled (Billing).</p>
        <Mock focus />

        <h2>Proposed props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(r) => <tr><td><code>{r[0]}</code></td><td><code>{r[1]}</code></td><td>{r[2]}</td></tr>}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <div class="tabs-doc__cols">
          <div class="tabs-doc__do"><strong>Do</strong><ul>
            <li>Group peer sections, such as settings categories.</li>
            <li>Keep labels short, one or two words.</li>
            <li>Keep the order and tab count stable.</li>
          </ul></div>
          <div class="tabs-doc__dont"><strong>Don't</strong><ul>
            <li>Use tabs for steps in a sequence.</li>
            <li>Nest tabs inside tabs.</li>
            <li>Use them to navigate to other pages; use links instead.</li>
          </ul></div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>The list has <code>role="tablist"</code>, each tab <code>role="tab"</code> and each panel <code>role="tabpanel"</code>.</li>
          <li>Tabs set <code>aria-selected</code> and <code>aria-controls</code>. Panels set <code>aria-labelledby</code>.</li>
          <li>Only the selected tab is in the tab order (roving tabindex). Left and Right arrows move between tabs, Home and End jump to the first and last.</li>
          <li>Disabled tabs are skipped by arrow keys.</li>
          <li>Selection must not rely on color alone: the indicator or background also marks it.</li>
        </ul>
      </div>
    </PageShell>
  );
}
