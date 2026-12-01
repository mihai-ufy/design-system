import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Tooltip.css";

const props = [
  ["content", "JSX.Element | string", "required", "Text shown in the tooltip. Keep it to a short phrase."],
  ["placement", '"top" | "bottom" | "left" | "right"', '"top"', "Preferred side. Flips when there is no room."],
  ["delay", "number", "300", "Milliseconds of hover before showing. Focus shows immediately."],
  ["disabled", "boolean", "false", "Never show the tooltip."],
  ["children", "JSX.Element", "required", "A single focusable trigger element."],
];

export default function TooltipPage() {
  return (
    <PageShell title="Tooltip" section="Components">
      <div class="tt">
        <div class="tt__notice">
          <p><strong>Planned, not yet implemented.</strong> Tooltip is listed as planned in the component registry and does not exist in <code>src/components</code>. Everything below is a proposal, and the mockups are static.</p>
        </div>

        <p>A tooltip is a short hint shown when a trigger is hovered or focused. Use it to name an icon-only button or add a small piece of supplementary information.</p>

        <h2>Mockups</h2>
        <div class="tt__stage">
          <div class="tt__anchor">
            <span class="tt__tip tt__tip--top">Save changes</span>
            <button class="tt__btn" type="button">Save</button>
          </div>
          <div class="tt__anchor">
            <button class="tt__btn" type="button">Settings</button>
            <span class="tt__tip tt__tip--bottom">Open preferences</span>
          </div>
        </div>

        <h2>Anatomy</h2>
        <ol>
          <li>Trigger: the focusable element the tooltip describes.</li>
          <li>Surface: a high-contrast box using <code>--ds-text</code> on <code>--ds-bg</code> inverted, radius <code>--ds-radius-sm</code>, shadow <code>--ds-shadow-md</code>.</li>
          <li>Arrow: a small rotated square pointing at the trigger.</li>
        </ol>

        <h2>Proposed props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <div class="tt__row">
          <div class="tt__do">
            <strong>Do</strong>
            <ul>
              <li>Label icon-only buttons.</li>
              <li>Keep text to a few words, without links or buttons.</li>
              <li>Repeat nothing that is already visible.</li>
            </ul>
          </div>
          <div class="tt__dont">
            <strong>Don't</strong>
            <ul>
              <li>Hide essential information or required instructions in a tooltip.</li>
              <li>Put interactive content inside; use a popover or Modal instead.</li>
              <li>Attach one to a disabled control without a focusable wrapper.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility expectations</h2>
        <ul>
          <li>The surface has <code>role="tooltip"</code> and the trigger references it with <code>aria-describedby</code>.</li>
          <li>It appears on keyboard focus as well as hover, and hides on blur.</li>
          <li>Escape dismisses it without moving focus.</li>
          <li>The pointer can move onto the tooltip without it disappearing.</li>
          <li>It must not be the only way to reach information, since touch devices have no hover.</li>
          <li>Text contrast must meet 4.5:1.</li>
        </ul>
      </div>
    </PageShell>
  );
}
