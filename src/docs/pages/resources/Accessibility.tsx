import { PageShell } from "../../PageShell";
import { Button } from "../../../../packages/core/src/components/Button";
import { Note } from "../../../../packages/core/src/components/Note";
import { DocTable, Example, Section } from "../../kit";

const checklist = [
  ["Button", "Native <button>; type defaults to \"button\"; focus-visible ring.", "Give icon-only buttons an aria-label."],
  ["TextField", "Visible <label for>; aria-invalid on error; aria-describedby points at the hint or error.", "Always pass label. Write errors that say how to fix the problem."],
  ["Switch", "Native <input type=\"checkbox\" role=\"switch\">, visually hidden; <label for> association, Space toggles.", "Keep the label describing the setting, not the state."],
  ["Card", "Title renders as <h3>.", "Check the heading level fits the page outline."],
  ["Badge", "Plain text in a span; no role.", "Do not rely on tone color alone; the text must carry the meaning."],
];

export default function AccessibilityPage() {
  return (
    <PageShell
      title="Accessibility"
      section="Resources"
      description="What the system provides for accessibility, and what stays your responsibility."
    >
      <Section
        title="Focus ring"
        description={<>Interactive components show a 2px <code>--ds-focus</code> outline with a 2px offset, only for <code>:focus-visible</code>.</>}
      >
        <Example
          code={`<Button variant="secondary">Tab to me</Button>
<Button variant="secondary">Then me</Button>`}
        >
          <Button variant="secondary">Tab to me</Button>
          <Button variant="secondary">Then me</Button>
        </Example>
        <p>Mouse clicks stay quiet while keyboard users always see where they are. Never remove the outline without a replacement.</p>
        <p>For Switch the real input is visually hidden, so the ring is drawn on the sibling control: <code>.ds-switch__input:focus-visible + .ds-switch__control</code>.</p>
      </Section>

      <Section title="Color contrast" description={<>Text and UI colors come from semantic tokens (<code>--ds-text</code>, <code>--ds-text-muted</code>, <code>--ds-primary</code>) with separate values for the dark theme.</>}>
        <p>Aim for 4.5:1 for body text and 3:1 for large text and component boundaries (WCAG AA). Measure when you combine tokens in new ways, particularly muted text on tinted surfaces and the <code>-soft</code> badge backgrounds. State is never conveyed by color alone: errors also add a text message and <code>aria-invalid</code>.</p>
      </Section>

      <Section title="Keyboard support" description="Native controls keep native behavior.">
        <p>Tab and Shift+Tab move focus, Enter or Space activate a Button, and disabled buttons leave the tab order. Switch and Checkbox are native inputs, so Space toggles them and forms post them. Keep tab order matching visual order and do not use positive <code>tabindex</code> values.</p>
      </Section>

      <Section title="In-house primitives" description="The system has no headless-UI dependency: interactive widgets share a few small primitives, each following the WAI-ARIA pattern for its role.">
        <p>Modal, Drawer, AlertDialog, CommandMenu, Popover and DatePicker share one dialog primitive (focus moved in and returned, Escape and outside presses closing the innermost layer; the modal ones, all but Popover, also keep Tab inside and hide the page from screen readers, and all of those but DatePicker stop it scrolling, while a Popover closes when focus moves out of it). Menu, ContextMenu, Menubar and the model selectors share a menu primitive (arrow keys, typeahead, submenus); Select and Toast have their own. Simpler widgets are built on native elements: Checkbox and Switch are real inputs, Collapse, Accordion and the AI panels share a small disclosure primitive, Tabs and ToggleGroup share a roving-focus helper, and Tooltip and the hover cards share a hover overlay that can be hovered and dismissed with Escape (a Tooltip is also announced through <code>aria-describedby</code>; the hover cards are not). Either way, state is exposed as data attributes (<code>data-checked</code>, <code>data-expanded</code>, <code>data-disabled</code>) which the styles use, so visual and accessible state cannot drift apart.</p>
      </Section>

      <Section title="ARIA labelling">
        <ul>
          <li>Prefer visible labels. TextField requires <code>label</code> unless you pass <code>aria-label</code> or <code>aria-labelledby</code>, and links it with <code>for</code> and the input's id (generated if omitted).</li>
          <li>Hints and errors are tied to the input with <code>aria-describedby</code>.</li>
          <li>Use <code>aria-label</code> only when there is no visible text, such as icon buttons. Extra attributes pass through to the underlying element.</li>
          <li>Do not add ARIA roles that duplicate native semantics.</li>
        </ul>
      </Section>

      <Section title="Reduced motion" description={<>Under <code>prefers-reduced-motion: reduce</code>, the motion tokens <code>--ds-duration-instant</code> through <code>--ds-duration-slow</code> all become 0ms.</>}>
        <p>Use these tokens for any transition or animation you write.</p>
        <Note tone="warning" title="Known gap">
          A few stylesheets (Checkbox, Item) still use fixed 150ms transitions rather than the tokens, so those short transitions are not yet disabled.
        </Note>
      </Section>

      <Section title="Per-component checklist" description="What each component builds in, and what you still provide.">
        <DocTable
          wrap
          columns={["Component", "Built in", "You provide"]}
          rows={checklist.map((r) => [<strong>{r[0]}</strong>, r[1], r[2]])}
        />
      </Section>

      <Section title="Before you ship">
        <ul>
          <li>Complete the main flow using only the keyboard.</li>
          <li>Check focus is visible on every stop, in light and dark themes.</li>
          <li>Check contrast of any custom token pairing.</li>
          <li>Test with a screen reader and with reduced motion enabled.</li>
        </ul>
      </Section>
    </PageShell>
  );
}
