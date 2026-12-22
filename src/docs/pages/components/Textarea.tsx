import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Textarea } from "../../../../packages/core/src/components/Textarea";
import "./Textarea.css";

const props: PropRow[] = [
  ["label", "string", "-", "Visible label, linked to the textarea. Required unless you pass aria-label or aria-labelledby. A blank or non-string value draws no label."],
  ["aria-label / aria-labelledby", "string", "-", "Accessible name when there is no visible label; one of label, aria-label or aria-labelledby is required."],
  ["hint", "string", "-", "Helper text below the field. A blank or non-string value draws nothing."],
  ["error", "string", "-", "Error message; marks the field invalid and replaces the hint. A blank or non-string value draws nothing and does not replace the hint."],
  ["value", "string", "-", "Text (controlled). A non-string value reads as uncontrolled."],
  ["defaultValue", "string", '""', "Initial text when uncontrolled. A non-string value reads as \"\"."],
  ["resize", '"none" | "vertical" | "both"', '"vertical"', "User resize handle; ignored with autoResize. An unknown value reads as \"vertical\"."],
  ["autoResize", "boolean", "false", "Fits the height to the text as it changes, including an initial or externally set value, instead of scrolling; turns the resize handle off. Only boolean true counts."],
  ["maxLength", "number", "-", "Native limit plus a live length/maxLength counter. Fractions round down; a negative, non-finite or non-numeric value sets no limit, and 0 still shows its counter."],
  ["onChange", "(value: string) => void", "-", "Called on every edit with the new text, before onInput; not on blur."],
  ["rows", "number", "3", "Initial height in lines. Fractions round down; below 1 or non-finite falls back to 3."],
  ["id", "string", "generated", "Id of the textarea; the label points at it and the hint or error gets id-desc. A blank, non-string or whitespace-containing value draws the generated id."],
  ["class", "string", "-", "Extra class names on the wrapper div, not the textarea. Only a non-blank string counts."],
  ["...rest", "textarea attributes", "-", "Forwarded to the textarea: placeholder, name, onInput and so on. Only boolean true counts for disabled and required, and only non-blank strings count for aria-label and aria-labelledby; aria-invalid and aria-describedby come from error and hint, your own are dropped."],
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

      <Section title="In a narrow host" description={<>The footer keeps its shape at 200px: a lone hint stays at the start, a long word breaks instead of pushing past the host, and the counter stays at the end.</>}>
        <Example class="tap__demo" align="stretch" code={`<div style="width: min(100%, 200px)">
  <Textarea label="Hint only" hint="Hint" />
  <Textarea label="Long hint" hint="Supercalifragilisticexpialidociousunbreakableword" />
  <Textarea label="Counter" maxLength={10} hint="Keep it short." />
</div>`}>
          <div style="width: min(100%, 200px); display: flex; flex-direction: column; gap: var(--ds-space-4)">
            <Textarea label="Hint only" hint="Hint" />
            <Textarea label="Long hint" hint="Supercalifragilisticexpialidociousunbreakableword" />
            <Textarea label="Counter" maxLength={10} hint="Keep it short." />
          </div>
        </Example>
      </Section>

      <Section title="In a flex row" description={<>A field beside a sibling gives up width instead of keeping its 20-column min-content width and pushing the row sideways.</>}>
        <Example class="tap__demo" align="stretch" code={`<div style="display: flex; gap: var(--ds-space-3); max-width: 420px">
  <div style="flex: none; width: 80px">Aside</div>
  <Textarea label="Notes" hint="Shrinks with the row." />
</div>`}>
          <div style="display: flex; gap: var(--ds-space-3); max-width: 420px">
            <div style="flex: none; width: 80px">Aside</div>
            <Textarea label="Notes" hint="Shrinks with the row." />
          </div>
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
