import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { ContextMenu } from "../../../components/ContextMenu";
import "./ContextMenu.css";

const props = [
  ["children", "JSX.Element", "-", "The trigger area that responds to right-click."],
  ["items", "MenuEntry[]", "-", "Items, separators and groups; same shape as Menu."],
  ["disabled", "boolean", "false", "Lets the native browser menu show instead."],
  ["triggerClass", "string", "-", "Replaces the default dashed trigger-area styling."],
];

const items = [
  { label: "Back", shortcut: "Alt+Left" },
  { label: "Reload", shortcut: "Ctrl+R" },
  { type: "separator" as const },
  { type: "group" as const, label: "Page", items: [{ label: "Save as...", shortcut: "Ctrl+S" }, { label: "Print", disabled: true }] },
  { type: "separator" as const },
  { label: "Delete", danger: true },
];

export default function ContextMenuPage() {
  return (
    <PageShell title="Context menu" section="Components">
      <div class="ctxm">
        <p>Context menu shows a list of actions when the user right-clicks (or long-presses) an area. It shares its entries and styling with Menu.</p>

        <h2>Example</h2>
        <ContextMenu items={items}>Right click here</ContextMenu>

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
          <li>Do use it for secondary shortcuts on rows, cards or canvases.</li>
          <li>Do keep every action reachable another way, for example a Menu button.</li>
          <li>Don't hide primary or destructive-only actions behind right-click.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The menu uses <code>role="menu"</code> with <code>menuitem</code> children.</li>
          <li>Arrow keys move focus, Enter or Space selects, Escape closes and restores focus.</li>
          <li>Disabled items are skipped by keyboard navigation.</li>
          <li>Keyboard users cannot right-click; provide an equivalent such as a Menu trigger.</li>
        </ul>
      </div>
    </PageShell>
  );
}
