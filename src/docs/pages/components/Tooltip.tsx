import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Tooltip } from "../../../components/Tooltip";
import "./Tooltip.css";

const props = [
  ["content", "JSX.Element", "required", "Content shown in the tooltip"],
  ["children", "JSX.Element", "required", "Trigger element; must be focusable"],
  ["placement", '"top" | "bottom" | "left" | "right"', '"top"', "Preferred side; flips if there is no room"],
  ["openDelay", "number", "300", "Milliseconds before opening on hover"],
  ["closeDelay", "number", "0", "Milliseconds before closing"],
  ["inverted", "boolean", "false", "Dark style on a light surface, light on dark"],
  ["disabled", "boolean", "false", "Prevents the tooltip from opening"],
  ["open / defaultOpen / onOpenChange", "boolean / boolean / (open) => void", "-", "Controlled and uncontrolled state"],
];

export default function TooltipPage() {
  return (
    <PageShell title="Tooltip" section="Components">
      <div class="tt">
        <p>A tooltip shows a short, non-interactive hint when an element is hovered or focused. Built on Kobalte, so it opens on keyboard focus and closes with Escape.</p>

        <h2>Default</h2>
        <div class="tt__row">
          <Tooltip content="Copy to clipboard"><button class="ds-btn ds-btn--secondary ds-btn--md">Copy</button></Tooltip>
        </div>

        <h2>Placement</h2>
        <div class="tt__row">
          <For each={["top", "right", "bottom", "left"] as const}>{(p) => (
            <Tooltip content={`Placed ${p}`} placement={p}><button class="ds-btn ds-btn--secondary ds-btn--md">{p}</button></Tooltip>
          )}</For>
        </div>

        <h2>Inverted</h2>
        <div class="tt__row">
          <Tooltip inverted content="Inverted tooltip"><button class="ds-btn ds-btn--secondary ds-btn--md">Hover me</button></Tooltip>
        </div>

        <h2>Delay</h2>
        <div class="tt__row">
          <Tooltip openDelay={0} content="Instant"><button class="ds-btn ds-btn--secondary ds-btn--md">No delay</button></Tooltip>
          <Tooltip openDelay={800} content="Slow to appear"><button class="ds-btn ds-btn--secondary ds-btn--md">800ms</button></Tooltip>
        </div>

        <h2>Disabled</h2>
        <div class="tt__row">
          <Tooltip disabled content="Never shown"><button class="ds-btn ds-btn--secondary ds-btn--md">Tooltip disabled</button></Tooltip>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(r) => (
              <tr><td><code>{r[0]}</code></td><td><code>{r[1]}</code></td><td>{r[2]}</td><td>{r[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <h3>Do</h3>
        <ul>
          <li>Keep text to a few words that clarify an icon or truncated label.</li>
          <li>Attach it to elements that can receive keyboard focus.</li>
        </ul>
        <h3>Don't</h3>
        <ul>
          <li>Put links, buttons or essential information inside; use a popover or dialog instead.</li>
          <li>Rely on a tooltip on touch devices, where hover is unavailable.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The trigger references the content through <code>aria-describedby</code> while open.</li>
          <li>Opens on focus and hover; Escape dismisses it.</li>
          <li>Animation is disabled with <code>prefers-reduced-motion</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
