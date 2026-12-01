import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Popover } from "../../../components/Popover";
import "./Popover.css";

const props = [
  ['trigger', 'JSX.Element', 'required', 'Content of the trigger button.'],
  ['title', 'JSX.Element', '-', 'Heading; names the popover.'],
  ['placement', '\'bottom-start\' | \'bottom\' | \'bottom-end\' | \'top-start\' | \'top\' | \'top-end\' | \'right\' | \'left\'', '\'bottom-start\'', 'Preferred side; flips when out of space.'],
  ['arrow', 'boolean', 'false', 'Show an arrow toward the trigger.'],
  ['open / defaultOpen', 'boolean', '-', 'Controlled / initial open state.'],
  ['onOpenChange', '(open: boolean) => void', '-', 'Open state callback.'],
  ['triggerClass', 'string', '-', 'Replace the trigger styling.'],
  ['children', 'JSX.Element', '-', 'Panel content.'],
];

export default function PopoverPage() {
  return (
    <PageShell title="Popover" section="Components">
      <div class="pop">
        <p>Popover shows rich, interactive content in a floating panel anchored to a trigger. It opens on click and stays until dismissed.</p>
        <h2>Basic</h2>
        <div class="pop__row">
          <Popover trigger="Open popover" title="Share link">Anyone with the link can view this page.</Popover>
          <Popover trigger="With arrow" arrow placement="top">A short explanation.</Popover>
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
          <li>Do use it for small forms, filters and extra detail.</li>
          <li>Don't use it for plain hints; use Tooltip.</li>
          <li>Don't use it for lists of actions; use Menu.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Trigger exposes <code>aria-expanded</code> and <code>aria-controls</code>.</li>
          <li>Escape and outside click close it; focus moves into the panel and returns to the trigger.</li>
          <li>The panel has a close button with an accessible name.</li>
        </ul>
      </div>
    </PageShell>
  );
}
