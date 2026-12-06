import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Textarea } from "../../../components/Textarea";
import "./Textarea.css";

const props: PropRow[] = [
  ["label", "string", "-", "Visible label, linked to the textarea. Required unless you pass aria-label or aria-labelledby."],
  ["aria-label / aria-labelledby", "string", "-", "Accessible name when there is no visible label; one of label, aria-label or aria-labelledby is required."],
  ["hint", "string", "-", "Helper text below the field."],
  ["error", "string", "-", "Error message; marks the field invalid and replaces the hint."],
  ["value", "string", "-", "Text (controlled)."],
  ["defaultValue", "string", '""', "Initial text when uncontrolled."],
  ["resize", '"none" | "vertical" | "both"', '"vertical"', "User resize handle; ignored with autoResize."],
  ["autoResize", "boolean", "false", "Fits the height to the text as the user types instead of scrolling; turns the resize handle off."],
  ["maxLength", "number", "-", "Native limit plus a live length/maxLength counter."],
  ["onChange", "(value: string) => void", "-", "Called on every edit with the new text, before onInput; not on blur."],
  ["rows", "number", "3", "Initial height in lines. The field is never shorter than three lines (min-height 4.5em), so fewer rows change nothing."],
  ["id", "string", "generated", "Id of the textarea; the label points at it and the hint or error gets id-desc."],
  ["class", "string", "-", "Extra class names on the wrapper div, not the textarea."],
  ["...rest", "textarea attributes", "-", "Forwarded to the textarea: placeholder, disabled, name, onInput and so on. aria-invalid and aria-describedby come from error and hint; your own are dropped."],
];

export default function TextareaPage() {
  const [text, setText] = createSignal("");
  return (
    <PageShell title="Textarea" section="Components" description="Collects multi-line text such as comments and descriptions, sharing its label, hint and error styling with TextField.">
      <Example class="tap__hero" code={`const [text, setText] = createSignal("");

<Textarea label="Comment" placeholder="Write something…" value={text()} onChange={setText}
  hint={\`\${text().length} characters\`} />`}>
        <Textarea label="Comment" placeholder="Write something…" hint={`${text().length} characters`} value={text()} onChange={setText} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Textarea } from "@neaguio/design-system";

<Textarea label="Message" rows={4} />`} />
      </Section>

      <Section title="Counter and auto-resize" description={<><code>maxLength</code> adds a live counter; <code>autoResize</code> grows the field with its content.</>}>
        <Example class="tap__demo" align="stretch" code={`<Textarea label="Bio" maxLength={120} hint="Keep it short." />
<Textarea label="Notes" autoResize placeholder="Grows as you type" />`}>
          <Textarea label="Bio" maxLength={120} hint="Keep it short." />
          <Textarea label="Notes" autoResize placeholder="Grows as you type" />
        </Example>
      </Section>

      <Section title="Error and disabled">
        <Example class="tap__demo" align="stretch" code={`<Textarea label="Message" error="Message is required." />
<Textarea label="Locked" disabled defaultValue="Comments are closed for this thread." />`}>
          <Textarea label="Message" error="Message is required." />
          <Textarea label="Locked" disabled defaultValue="Comments are closed for this thread." />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Show a counter when there is a hard limit.", "Size the initial rows to the expected answer length."]}
          dont={["Use it for single-line input; use TextField.", "Rely on the placeholder instead of a label."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The label is bound with <code>for</code>/<code>id</code>.</li>
          <li>Errors set <code>aria-invalid</code>; hint and error are referenced by <code>aria-describedby</code>, which replaces any you pass.</li>
          <li>The counter is a polite live region, announced as the length changes; it is not part of the description.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
