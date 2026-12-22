import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Popover } from "../../../../packages/core/src/components/Popover";
import { TextField } from "../../../../packages/core/src/components/TextField";

const props: PropRow[] = [
  ["trigger", "JSX.Element", "-", "Required. Content of the trigger button: text or an icon, not a Button or another control (it would end up inside a button)."],
  ["title", "JSX.Element", "-", "Heading (an h2) and the popover's accessible name. Without it (or with a blank one) the dialog has no name."],
  ["placement", '"bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "left" | "right" | "start" | "end"', '"bottom-start"', "Preferred side and alignment; flips to the other side, then shifts, to stay in view. start and end follow the text direction. An unknown value reads as \"bottom-start\"."],
  ["arrow", "boolean", "false", "Show an arrow toward the trigger."],
  ["class", "string", "-", "Extra class for the popover panel."],
  ["open", "boolean", "-", "Controlled open state; the popover then only follows it."],
  ["defaultOpen", "boolean", "false", "Initial open state when uncontrolled. A non-boolean reads as false."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called with the new state when the trigger, the close button, Escape, a press outside or focus moving out opens or closes it."],
  ["triggerClass", "string", '"ds-popover__trigger"', "Class for the trigger button; replaces the default trigger styling. A blank one reads as the default."],
  ["children", "JSX.Element", "-", "Panel content, above the close button."],
];

export default function PopoverPage() {
  return (
    <PageShell title="Popover" section="Components" description="Shows rich, interactive content in a floating panel anchored to a trigger; it opens on click and stays until dismissed.">
      <Example minHeight={280} code={`<Popover trigger="Share" title="Share link">
  <p style={{ margin: "0 0 var(--ds-space-3)" }}>Anyone with the link can view this page.</p>
  <TextField aria-label="Link" value="https://example.com/d/42" readonly />
</Popover>`}>
        <Popover trigger="Share" title="Share link">
          <p style={{ margin: "0 0 var(--ds-space-3)" }}>Anyone with the link can view this page.</p>
          <TextField aria-label="Link" value="https://example.com/d/42" readonly />
        </Popover>
      </Example>

      <Section title="Usage">
        <Code code={`import { Popover } from "@neaguio/design-system";

<Popover trigger="Details" title="Heading">Panel content</Popover>`} />
      </Section>

      <Section title="Arrow and placement" description={<>Add an <code>arrow</code> and choose the preferred side with <code>placement</code>.</>}>
        <Example minHeight={280} code={`<Popover trigger="Top" arrow placement="top">A short explanation.</Popover>
<Popover trigger="Right" arrow placement="right">A short explanation.</Popover>
<Popover trigger="Bottom" arrow placement="bottom">A short explanation.</Popover>
<Popover trigger="Left" arrow placement="left">A short explanation.</Popover>`}>
          <Popover trigger="Top" arrow placement="top">A short explanation.</Popover>
          <Popover trigger="Right" arrow placement="right">A short explanation.</Popover>
          <Popover trigger="Bottom" arrow placement="bottom">A short explanation.</Popover>
          <Popover trigger="Left" arrow placement="left">A short explanation.</Popover>
        </Example>
      </Section>


      <Section title="Narrow hosts and long words" description={<>The panel breaks unbreakable words inside itself and stays in a 200px host, and an untitled panel keeps its first row clear of the close button.</>}>
        <Example minHeight={280} code={`<div style={{ width: "200px" }}>
  <Popover trigger="Long word" title="Long word">averylongunbreakablewordthatmustbreakinsideitsownpanelwithoutspillingpastitsedge</Popover>
  <Popover trigger="Untitled"><TextField aria-label="Link" value="https://example.com/d/42" readonly /></Popover>
</div>`}>
          <div style={{ width: "200px" }}>
            <Popover trigger="Long word" title="Long word">averylongunbreakablewordthatmustbreakinsideitsownpanelwithoutspillingpastitsedge</Popover>
            <Popover trigger="Untitled"><TextField aria-label="Link" value="https://example.com/d/42" readonly /></Popover>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for small forms, filters and extra detail."]}
          dont={["Use it for plain hints; use Tooltip.", "Use it for lists of actions; use Menu."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The trigger is a button with <code>aria-haspopup="dialog"</code> and <code>aria-expanded</code>, and <code>aria-controls</code> while open; Enter and Space open it.</li>
          <li>The panel is a non-modal <code>role="dialog"</code>, named by its <code>title</code> (give every popover one). Focus moves to its first control, else to the close button, which comes last and is named "Close".</li>
          <li>Escape, a press outside, the close button or focus moving out of the panel close it; focus goes back to the trigger unless it has moved on.</li>
          <li>Tab is not kept inside, and the rest of the page stays readable and scrollable. Inside a Modal or Drawer the panel is portaled into that dialog, so it counts as inside it, and Escape closes only the popover.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
