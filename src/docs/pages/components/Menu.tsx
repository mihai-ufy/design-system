import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Menu, type MenuEntry } from "../../../components/Menu";
import "./Menu.css";

const basic: MenuEntry[] = [
  { label: "Profile" },
  { label: "Settings", shortcut: "Ctrl+," },
  { label: "Billing" },
  { type: "separator" },
  { label: "Sign out" },
];
const rich: MenuEntry[] = [
  { type: "group", label: "Project", items: [
    { label: "Rename", shortcut: "F2" },
    { label: "Duplicate", shortcut: "Ctrl+D" },
    { label: "Archive", disabled: true },
  ] },
  { type: "separator" },
  { label: "Delete project", danger: true },
];

const props = [
  ["trigger", "JSX.Element", "Content of the trigger button"],
  ["items", "MenuEntry[]", "Items, separators and groups"],
  ["placement", "string", "Popover placement; default bottom-start"],
  ["disabled", "boolean", "Disables the trigger"],
  ["triggerClass", "string", "Replaces the default trigger styling"],
  ["aria-label", "string", "Accessible name for icon-only triggers"],
];
const itemProps = [
  ["label", "JSX.Element", "Item text"],
  ["onSelect", "() => void", "Called on click or Enter"],
  ["disabled", "boolean", "Not focusable or selectable"],
  ["danger", "boolean", "Destructive styling"],
  ["shortcut", "string", "Hint shown on the right"],
  ["icon", "JSX.Element", "Leading icon"],
  ["href", "string", "Renders the item as a link"],
];

export default function MenuPage() {
  return (
    <PageShell title="Menu" section="Components">
      <div class="mnu">
        <p>A menu shows a list of actions in a floating panel, opened from a button. Built on Kobalte's DropdownMenu, so keyboard and screen reader behavior is handled for you.</p>

        <h2>Default</h2>
        <div class="mnu__row"><Menu trigger="Account" items={basic} /></div>

        <h2>Groups, shortcuts and danger</h2>
        <div class="mnu__row"><Menu trigger="Project actions" items={rich} /></div>

        <h2>Placement</h2>
        <div class="mnu__row">
          <Menu trigger="Bottom start" items={basic} />
          <Menu trigger="Bottom end" placement="bottom-end" items={basic} />
          <Menu trigger="Top" placement="top" items={basic} />
        </div>

        <h2>States</h2>
        <div class="mnu__row"><Menu trigger="Disabled" items={basic} disabled /></div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Description</th></tr></thead>
          <tbody><For each={props}>{(p) => <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td></tr>}</For></tbody>
        </table>
        <h2>Item props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Description</th></tr></thead>
          <tbody><For each={itemProps}>{(p) => <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td></tr>}</For></tbody>
        </table>

        <h2>Guidance</h2>
        <div class="mnu__dos">
          <div class="mnu__do"><strong>Do</strong>Use verbs for labels, group related actions, and put destructive actions last behind a separator.</div>
          <div class="mnu__dont"><strong>Don't</strong>Nest menus deeply, hide the only path to a primary action, or use a menu for navigation between pages.</div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>The trigger exposes <code>aria-haspopup</code> and <code>aria-expanded</code>; the panel has role <code>menu</code>.</li>
          <li>Arrow keys move focus, Enter or Space selects, Escape closes and returns focus to the trigger; typing jumps to a matching item.</li>
          <li>Icon-only triggers need an <code>aria-label</code>.</li>
          <li>Disabled items are skipped by selection and dimmed; the open animation respects reduced motion.</li>
        </ul>
      </div>
    </PageShell>
  );
}
