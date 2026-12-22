import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { ErrorMessage } from "../../../../packages/core/src/components/ErrorMessage";

const props: PropRow[] = [["size", '"sm" | "md"', '"sm"', "Text size."]];

export default function ErrorMessagePage() {
  return (
    <PageShell title="ErrorMessage" section="Components" description="Inline error text, typically shown below a form field.">
      <Example code={`<ErrorMessage>Email is required.</ErrorMessage>`}>
        <ErrorMessage>Email is required.</ErrorMessage>
      </Example>

      <Section title="Usage">
        <Code code={`import { ErrorMessage } from "@neaguio/design-system";

<ErrorMessage>Email is required.</ErrorMessage>`} />
      </Section>

      <Section title="Medium" description={<>Use <code>size="md"</code> for messages that are not tied to a single field.</>}>
        <Example code={`<ErrorMessage size="md">Could not save changes.</ErrorMessage>`}>
          <ErrorMessage size="md">Could not save changes.</ErrorMessage>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Say what went wrong and how to fix it.", <>Link it to its field with <code>aria-describedby</code>.</>]}
          dont={["Show it before the user has interacted.", "Use it for non-error info; use Note."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders <code>role="alert"</code> so it is announced when inserted.</li>
          <li>The icon is hidden from assistive tech.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
