import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Textarea } from "../../../components/Textarea";
import "./Textarea.css";

const props: PropRow[] = [
  ["label", "string", "required", "Visible label and accessible name."],
  ["hint / error", "string", "-", "Helper text; error also marks the field invalid."],
  ["value / defaultValue", "string", "-", "Controlled / initial text."],
  ["resize", '"none" | "vertical" | "both"', '"vertical"', "User resize handle."],
  ["autoResize", "boolean", "false", "Grow with content."],
  ["maxLength", "number", "-", "Native limit plus a live counter."],
  ["onChange", "(value: string) => void", "-", "Called on every edit with the new text."],
  ["...rest", "textarea attributes", "-", "rows, placeholder, disabled, name and so on."],
];

export default function TextareaPage() {
  const [text, setText] = createSignal("");
  return (
    <PageShell title="Textarea" section="Components" description="Collects multi-line text such as comments and descriptions, sharing its label, hint and error styling with TextField.">
      <Example code={`const [text, setText] = createSignal("");

<Textarea label="Comment" placeholder="Write something..." value={text()} onChange={setText}
  hint={\`\${text().length} characters\`} />`}>
        <Textarea label="Comment" placeholder="Write something..." hint={`${text().length} characters`} value={text()} onChange={setText} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Textarea } from "design-system";

<Textarea label="Message" rows={4} />`} />
      </Section>

      <Section title="Counter and auto-resize" description="maxLength adds a live counter; autoResize grows the field with its content.">
        <Example class="tap__demo" align="stretch" code={`<Textarea label="Bio" maxLength={120} hint="Keep it short." />
<Textarea label="Notes" autoResize rows={1} placeholder="Grows as you type" />`}>
          <Textarea label="Bio" maxLength={120} hint="Keep it short." />
          <Textarea label="Notes" autoResize rows={1} placeholder="Grows as you type" />
        </Example>
      </Section>

      <Section title="Error and disabled">
        <Example class="tap__demo" align="stretch" code={`<Textarea label="Message" error="Message is required." />
<Textarea label="Locked" disabled defaultValue="Read only for now" />`}>
          <Textarea label="Message" error="Message is required." />
          <Textarea label="Locked" disabled defaultValue="Read only for now" />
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
          <li>Errors set <code>aria-invalid</code>; hint and error are referenced by <code>aria-describedby</code>.</li>
          <li>The counter is a polite live region.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
