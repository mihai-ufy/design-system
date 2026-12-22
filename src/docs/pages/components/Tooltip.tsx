import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Tooltip } from "../../../../packages/core/src/components/Tooltip";
import { Button } from "../../../../packages/core/src/components/Button";
import { Icon } from "../../../../packages/icons/src/icons";

const props: PropRow[] = [
  ["content", "JSX.Element", "required", "Content shown in the tooltip. A blank one draws nothing."],
  ["children", "JSX.Element", "required", "Trigger element; must be focusable. A blank one draws nothing."],
  ["placement", '"top" | "bottom" | "left" | "right" | "start" | "end"', '"top"', "Preferred side; flips if there is no room. `start`/`end` follow the text direction. An unknown one reads as \"top\"."],
  ["openDelay", "number", "300", "Milliseconds before opening on hover. A non-finite value reads as the default, a negative one opens at once."],
  ["closeDelay", "number", "0", "Milliseconds before closing. A non-finite value reads as the default, a negative one closes at once."],
  ["inverted", "boolean", "false", "Surface colours with a border instead of the default contrasting fill. Only boolean `true` counts."],
  ["disabled", "boolean", "false", "Prevents the tooltip from opening. Only boolean `true` counts."],
  ["toggle", "boolean", "false", "A click or tap on the trigger opens it and keeps it open; a second one closes it (a toggletip)."],
  ["open", "boolean", "-", "Open state (controlled). Only a boolean counts; any other value reads as uncontrolled."],
  ["defaultOpen", "boolean", "false", "Initial open state when uncontrolled. Only boolean `true` counts."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called when the tooltip opens or closes. Only a function counts."],
];

export default function TooltipPage() {
  return (
    <PageShell title="Tooltip" section="Components" description="Shows a short, non-interactive hint when an element is hovered or focused; opens on keyboard focus and closes with Escape.">
      <Example minHeight={160} code={`<Tooltip content="Copy to clipboard">
  <Button variant="secondary">Copy</Button>
</Tooltip>`}>
        <Tooltip content="Copy to clipboard"><Button variant="secondary">Copy</Button></Tooltip>
      </Example>

      <Section title="Usage">
        <Code code={`import { Button, Tooltip } from "@neaguio/design-system";

<Tooltip content="Delete item" placement="bottom">
  <Button aria-label="Delete">…</Button>
</Tooltip>`} />
      </Section>

      <Section title="Placement" description="The tooltip flips to the opposite side when there is no room.">
        <Example minHeight={160} code={`<Tooltip content="Placed top" placement="top"><Button variant="secondary">top</Button></Tooltip>
<Tooltip content="Placed right" placement="right"><Button variant="secondary">right</Button></Tooltip>
<Tooltip content="Placed bottom" placement="bottom"><Button variant="secondary">bottom</Button></Tooltip>
<Tooltip content="Placed left" placement="left"><Button variant="secondary">left</Button></Tooltip>`}>
          <For each={["top", "right", "bottom", "left"] as const}>{(p) => (
            <Tooltip content={`Placed ${p}`} placement={p}><Button variant="secondary">{p}</Button></Tooltip>
          )}</For>
        </Example>
      </Section>

      <Section title="Inverted" description="By default a tooltip contrasts with the page: dark on a light theme, light on a dark one. Inverted uses the surface colours with a border instead.">
        <Example minHeight={160} code={`<Tooltip inverted content="Inverted tooltip"><Button variant="secondary">Hover me</Button></Tooltip>`}>
          <Tooltip inverted content="Inverted tooltip"><Button variant="secondary">Hover me</Button></Tooltip>
        </Example>
      </Section>

      <Section title="Delay" description="Tune how long hover must last before the tooltip opens.">
        <Example minHeight={160} code={`<Tooltip openDelay={0} content="Instant"><Button variant="secondary">No delay</Button></Tooltip>
<Tooltip openDelay={800} content="Slow to appear"><Button variant="secondary">800ms</Button></Tooltip>`}>
          <Tooltip openDelay={0} content="Instant"><Button variant="secondary">No delay</Button></Tooltip>
          <Tooltip openDelay={800} content="Slow to appear"><Button variant="secondary">800ms</Button></Tooltip>
        </Example>
      </Section>

      <Section title="Disabled">
        <Example minHeight={160} code={`<Tooltip disabled content="Never shown"><Button variant="secondary">Tooltip disabled</Button></Tooltip>`}>
          <Tooltip disabled content="Never shown"><Button variant="secondary">Tooltip disabled</Button></Tooltip>
        </Example>
      </Section>

      <Section title="Toggletip" description="With toggle, a click or tap on the trigger opens the tooltip and keeps it open until Escape, a press outside, scrolling, focus moving on or another tooltip opening; a second one closes it. Use it for an info button whose tooltip is the only place its text lives, so touch screens, which have no hover, can show it too. Description's hint is one.">
        <Example minHeight={160} code={`<Tooltip toggle content="Billed on the 1st of each month.">
  <Button variant="ghost" size="sm" shape="circle" aria-label="About billing">
    <Icon name="circle-help" />
  </Button>
</Tooltip>`}>
          <Tooltip toggle content="Billed on the 1st of each month.">
            <Button variant="ghost" size="sm" shape="circle" aria-label="About billing"><Icon name="circle-help" /></Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Long content" description="The bubble is capped at 260px (the viewport minus 16px on a narrow screen) and long words break inside it instead of spilling past the trigger.">
        <Example minHeight={160} code={`<Tooltip content="Billing reference: https://billing.example.com/invoices/very-long-unbreakable-token-1234567890">
  <Button variant="secondary">Invoice</Button>
</Tooltip>`}>
          <Tooltip content="Billing reference: https://billing.example.com/invoices/very-long-unbreakable-token-1234567890"><Button variant="secondary">Invoice</Button></Tooltip>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep text to a few words that clarify an icon or truncated label.", "Attach it to elements that can receive keyboard focus."]}
          dont={["Put links, buttons or essential information inside; use a popover or dialog instead.", "Rely on a tooltip on touch devices, where hover is unavailable; a toggletip (toggle) works there."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The trigger references the content through <code>aria-describedby</code> while open.</li>
          <li>Opens on focus and hover; Escape dismisses it. With <code>toggle</code>, a click, tap, Enter or Space on the trigger also opens it.</li>
          <li>Animation is disabled with <code>prefers-reduced-motion</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
