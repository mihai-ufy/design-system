import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Accessibility.css";

const checklist = [
  ["Button", "Native <button>; type defaults to \"button\"; focus-visible ring.", "Give icon-only buttons an aria-label."],
  ["TextField", "Visible <label for>; aria-invalid on error; aria-describedby points at the hint or error.", "Always pass label. Write errors that say how to fix the problem."],
  ["Switch", "Kobalte Switch: role=\"switch\", real hidden input, label association, Space toggles.", "Keep the label describing the setting, not the state."],
  ["Card", "Title renders as <h3>.", "Check the heading level fits the page outline."],
  ["Badge", "Plain text in a span; no role.", "Do not rely on tone color alone; the text must carry the meaning."],
];

export default function AccessibilityPage() {
  return (
    <PageShell title="Accessibility" section="Resources">
      <div class="a11y">
        <p>Components are built on native elements first and Kobalte primitives where a custom widget is needed. This page describes what the system provides and what stays your responsibility.</p>

        <h2>Focus ring</h2>
        <p>Interactive components show a 2px outline in <code>--ds-focus</code> with a 2px offset, only for <code>:focus-visible</code>, so mouse clicks stay quiet while keyboard users always see where they are. Never remove the outline without a replacement.</p>
        <div class="a11y__demo">
          <button class="a11y__btn">Tab to me</button>
          <button class="a11y__btn">Then me</button>
        </div>
        <p>For Switch the real input is visually hidden, so the ring is drawn on the sibling control: <code>.ds-switch__input:focus-visible + .ds-switch__control</code>.</p>

        <h2>Color contrast</h2>
        <p>Text and UI colors come from semantic tokens (<code>--ds-text</code>, <code>--ds-text-muted</code>, <code>--ds-primary</code>) with separate values for the dark theme. Aim for 4.5:1 for body text and 3:1 for large text and component boundaries (WCAG AA). Measure when you combine tokens in new ways, particularly muted text on tinted surfaces and the <code>-soft</code> badge backgrounds. State is never conveyed by color alone: errors also add a text message and <code>aria-invalid</code>.</p>

        <h2>Keyboard support</h2>
        <p>Native controls keep native behavior: Tab and Shift+Tab move focus, Enter or Space activate a Button, and disabled buttons leave the tab order. Switch, built on Kobalte, toggles with Space. Keep tab order matching visual order and do not use positive <code>tabindex</code> values.</p>

        <h2>Kobalte primitives</h2>
        <p>Where a widget needs roles, state and keyboard handling that HTML lacks, the system wraps Kobalte rather than reimplementing it. Switch is the current example. Kobalte exposes state as data attributes (<code>data-checked</code>, <code>data-disabled</code>) which the styles use, so visual and accessible state cannot drift apart. Planned overlays and composite widgets (Menu, Modal, Select, Tabs) will follow the same approach, including focus trapping and return of focus.</p>

        <h2>ARIA labelling</h2>
        <ul>
          <li>Prefer visible labels. TextField requires <code>label</code> and links it with <code>for</code> and a generated id.</li>
          <li>Hints and errors are tied to the input with <code>aria-describedby</code>.</li>
          <li>Use <code>aria-label</code> only when there is no visible text, such as icon buttons. Extra attributes pass through to the underlying element.</li>
          <li>Do not add ARIA roles that duplicate native semantics.</li>
        </ul>

        <h2>Reduced motion</h2>
        <p>Under <code>prefers-reduced-motion: reduce</code>, the motion tokens <code>--ds-duration-instant</code> through <code>--ds-duration-slow</code> all become 0ms. Use these tokens for any transition or animation you write. Note that the current component stylesheet uses fixed 0.15s transitions for color and thumb movement rather than the tokens, so those short transitions are not yet disabled.</p>

        <h2>Per-component checklist</h2>
        <table>
          <thead><tr><th>Component</th><th>Built in</th><th>You provide</th></tr></thead>
          <tbody>
            <For each={checklist}>{(r) => (
              <tr><td><strong>{r[0]}</strong></td><td>{r[1]}</td><td>{r[2]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Before you ship</h2>
        <ul>
          <li>Complete the main flow using only the keyboard.</li>
          <li>Check focus is visible on every stop, in light and dark themes.</li>
          <li>Check contrast of any custom token pairing.</li>
          <li>Test with a screen reader and with reduced motion enabled.</li>
        </ul>
      </div>
    </PageShell>
  );
}
