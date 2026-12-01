import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Popover } from "../../../components/Popover";

const props: PropRow[] = [
  ["trigger", "JSX.Element", "-", "Required. Content of the trigger button."],
  ["title", "JSX.Element", "-", "Heading; names the popover."],
  ["placement", "'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'top-end' | 'right' | 'left'", "'bottom-start'", "Preferred side; flips when out of space."],
  ["arrow", "boolean", "false", "Show an arrow toward the trigger."],
  ["open", "boolean", "-", "Controlled open state."],
  ["defaultOpen", "boolean", "false", "Initial open state."],
  ["onOpenChange", "(open: boolean) => void", "-", "Open state callback."],
  ["triggerClass", "string", "-", "Replace the trigger styling."],
  ["children", "JSX.Element", "-", "Panel content."],
];

export default function PopoverPage() {
  return (
    <PageShell title="Popover" section="Components" description="Shows rich, interactive content in a floating panel anchored to a trigger; it opens on click and stays until dismissed.">
      <Example minHeight={280} code={`<Popover trigger="Open popover" title="Share link">
  Anyone with the link can view this page.
</Popover>`}>
        <Popover trigger="Open popover" title="Share link">Anyone with the link can view this page.</Popover>
      </Example>

      <Section title="Usage">
        <Code code={`import { Popover } from "design-system";

<Popover trigger="Details" title="Heading">Panel content</Popover>`} />
      </Section>

      <Section title="Arrow and placement" description="Add an arrow and choose the preferred side.">
        <Example minHeight={280} code={`<Popover trigger="With arrow" arrow placement="top">A short explanation.</Popover>`}>
          <Popover trigger="With arrow" arrow placement="top">A short explanation.</Popover>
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
          <li>Trigger exposes <code>aria-expanded</code> and <code>aria-controls</code>.</li>
          <li>Escape and outside click close it; focus moves into the panel and returns to the trigger.</li>
          <li>The panel has a close button with an accessible name.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
