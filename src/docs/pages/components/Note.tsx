import { createSignal, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Note } from "../../../../packages/core/src/components/Note";
import { Button } from "../../../../packages/core/src/components/Button";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { info, triangleAlert } from "@neaguio/design-system-icons/glyphs";

const props: PropRow[] = [
  ["tone", '"neutral" | "info" | "success" | "warning" | "danger"', '"neutral"', "Color treatment. An unknown tone reads as \"neutral\"."],
  ["title", "JSX.Element", "-", "Bold heading. A blank one draws nothing."],
  ["action", "JSX.Element", "-", "Trailing content such as a button. A blank one draws nothing; a note with no title, action or content draws nothing."],
  ["icon", "JSX.Element", "-", "Leading icon, aligned with the top of the body. A blank one draws nothing."],
  ["onClose", "() => void", "-", "Renders a \"Dismiss\" button that calls this; the caller removes or hides the note. Only a function counts."],
  ["role", "string", '"note"', '"alert" for danger by default. A blank role reads as the default.'],
];

function Dismissable() {
  const [visible, setVisible] = createSignal(true);
  return (
    <Show when={visible()} fallback={<Button size="sm" onClick={() => setVisible(true)}>Show note again</Button>}>
      <Note tone="warning" title="Check your plan" icon={<Icon name="triangle-alert" fallback={triangleAlert} size="sm" />} onClose={() => setVisible(false)}>
        You are close to the limit.
      </Note>
    </Show>
  );
}

export default function NotePage() {
  return (
    <PageShell title="Note" section="Components" description="A callout that draws attention to contextual information.">
      <Example layout="column" align="stretch" code={`<Note tone="info">Deploys are paused during Sunday's maintenance window.</Note>`}>
        <Note tone="info">Deploys are paused during Sunday's maintenance window.</Note>
      </Example>

      <Section title="Usage">
        <Code code={`import { Note } from "@neaguio/design-system";

<Note tone="warning" title="Check your plan">You are close to the limit.</Note>`} />
      </Section>

      <Section title="Tones" description="Pick the tone that matches the severity.">
        <Example layout="column" align="stretch" code={`<Note>Neutral note.</Note>
<Note tone="info">Heads up.</Note>
<Note tone="success">Saved.</Note>
<Note tone="warning">Check your plan.</Note>
<Note tone="danger">Something failed.</Note>`}>
          <Note>Neutral note.</Note>
          <Note tone="info">Heads up.</Note>
          <Note tone="success">Saved.</Note>
          <Note tone="warning">Check your plan.</Note>
          <Note tone="danger">Something failed.</Note>
        </Example>
      </Section>

      <Section title="Title and action" description="Add a heading and a trailing control.">
        <Example layout="column" align="stretch" code={`<Note tone="info" title="Update available" action={<Button size="sm">Update</Button>}>
  Version 2 is out.
</Note>
<Note tone="danger" title="Payment failed" action={<Button size="sm">Retry</Button>}>
  https://billing.example.com/invoices/very-long-unbreakable-token-1234567890
</Note>`}>
          <Note tone="info" title="Update available" action={<Button size="sm">Update</Button>}>Version 2 is out.</Note>
          <Note tone="danger" title="Payment failed" action={<Button size="sm">Retry</Button>}>
            https://billing.example.com/invoices/very-long-unbreakable-token-1234567890
          </Note>
        </Example>
      </Section>

      <Section title="Icon and dismiss" description="A leading `icon` takes the tone colour; `onClose` renders a named Dismiss button and the caller removes the note.">
        <Example layout="column" align="stretch" code={`<Note tone="info" icon={<Icon name="info" fallback={info} size="sm" />}>Deploys are paused during Sunday's maintenance window.</Note>
<Show when={visible()} fallback={<Button size="sm" onClick={() => setVisible(true)}>Show note again</Button>}>
  <Note tone="warning" title="Check your plan" icon={<Icon name="triangle-alert" fallback={triangleAlert} size="sm" />} onClose={() => setVisible(false)}>
    You are close to the limit.
  </Note>
</Show>`}>
          <Note tone="info" icon={<Icon name="info" fallback={info} size="sm" />}>Deploys are paused during Sunday's maintenance window.</Note>
          <Dismissable />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a 160px host the body breaks long words and the action drops below it instead of crushing the body to 0px; a declared width is the outer width (border-box).">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Note tone="danger" title="Payment failed" action={<Button size="sm">Retry payment</Button>}>
    https://billing.example.com/invoices/very-long-unbreakable-token-1234567890
  </Note>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Note tone="danger" title="Payment failed" action={<Button size="sm">Retry payment</Button>}>
              https://billing.example.com/invoices/very-long-unbreakable-token-1234567890
            </Note>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep notes short.", "Use the tone that matches severity."]}
          dont={["Use notes for transient messages; use Toast.", "Stack many notes."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Uses <code>role="note"</code>; danger tone uses <code>role="alert"</code>.</li>
          <li>The dismiss button is named "Dismiss"; the leading icon is decorative.</li>
          <li>Color is supplemental to the text content.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
