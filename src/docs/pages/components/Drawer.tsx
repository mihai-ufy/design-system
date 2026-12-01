import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Drawer } from "../../../components/Drawer";
import { Button } from "../../../components/Button";
import "./Drawer.css";

const props = [
  ['open / defaultOpen', 'boolean', '-', 'Controlled / initial open state.'],
  ['onOpenChange', '(open: boolean) => void', '-', 'Called when the drawer opens or closes.'],
  ['trigger', 'JSX.Element', '-', 'Element that opens the drawer.'],
  ['title', 'JSX.Element', 'required', 'Heading; also the accessible name.'],
  ['description', 'JSX.Element', '-', 'Supporting text under the title.'],
  ['actions', 'JSX.Element', '-', 'Footer buttons.'],
  ['side', '\'left\' | \'right\' | \'bottom\'', '\'right\'', 'Edge the drawer attaches to.'],
  ['children', 'JSX.Element', '-', 'Body content.'],
];

export default function DrawerPage() {
  return (
    <PageShell title="Drawer" section="Components">
      <div class="drw">
        <p>Drawer is a panel that slides in from the edge of the screen for secondary tasks such as filters, details or settings. It is modal: focus is trapped and the page behind is inert.</p>
        <h2>Sides</h2>
        <div class="drw__row">
          <For each={["right", "left", "bottom"] as const}>{(s) => (
            <Drawer side={s} trigger={<Button variant="secondary">Open {s}</Button>} title="Filters" description="Narrow the list of results."
              actions={<Button>Apply</Button>}>
              Drawer content goes here.
            </Drawer>
          )}</For>
        </div>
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
          <li>Do use it for contextual tasks that should keep the page visible behind.</li>
          <li>Do put the primary action in <code>actions</code>.</li>
          <li>Don't use it for short confirmations; use Modal.</li>
          <li>Don't nest drawers.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Built on a dialog: <code>role="dialog"</code>, focus trap, Escape and overlay click close it, and focus returns to the trigger.</li>
          <li>The title and description are linked via <code>aria-labelledby</code> and <code>aria-describedby</code>.</li>
          <li>The close button has an accessible name.</li>
          <li>Slide animation is disabled with <code>prefers-reduced-motion</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
