import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Popover } from "../../../components/Popover";
import { TextField } from "../../../components/TextField";

const props: PropRow[] = [
  ["trigger", "JSX.Element", "-", "Required. Content of the trigger button."],
  ["title", "JSX.Element", "-", "Heading; names the popover."],
  ["placement", '"bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "left" | "right" | "start" | "end"', '"bottom-start"', "Preferred side; flips when out of space. start and end follow the text direction."],
  ["arrow", "boolean", "false", "Show an arrow toward the trigger."],
  ["class", "string", "-", "Class for the popover panel."],
  ["open", "boolean", "-", "Controlled open state."],
  ["defaultOpen", "boolean", "false", "Initial open state."],
  ["onOpenChange", "(open: boolean) => void", "-", "Open state callback."],
  ["triggerClass", "string", "-", "Class for the trigger button; replaces the default trigger styling."],
  ["children", "JSX.Element", "-", "Panel content."],
];

export default function PopoverPage() {
  return (
    <PageShell title="Popover" section="Components" description="Shows rich, interactive content in a floating panel anchored to a trigger; it opens on click and stays until dismissed.">
      <Example minHeight={280} code={`<Popover trigger="Share" title="Share link">
  <p>Anyone with the link can view this page.</p>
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
<Popover trigger="Right" arrow placement="right">…</Popover>
<Popover trigger="Bottom" arrow placement="bottom">…</Popover>
<Popover trigger="Left" arrow placement="left">…</Popover>`}>
          <Popover trigger="Top" arrow placement="top">A short explanation.</Popover>
          <Popover trigger="Right" arrow placement="right">A short explanation.</Popover>
          <Popover trigger="Bottom" arrow placement="bottom">A short explanation.</Popover>
          <Popover trigger="Left" arrow placement="left">A short explanation.</Popover>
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
