import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { EmptyState } from "../../../components/EmptyState";
import { Button } from "../../../components/Button";
import { Icon } from "../../../icons";

const props: PropRow[] = [
  ["title", "JSX.Element", "required", "Heading."],
  ["description", "JSX.Element", "-", "Supporting text."],
  ["icon", "JSX.Element", "-", "Decorative icon."],
  ["action", "JSX.Element", "-", "Call to action."],
  ["children", "JSX.Element", "-", "Extra content between the description and the action."],
  ["class", "string", "-", "Extra class names. Other HTML attributes pass through to the root."],
];

export default function EmptyStatePage() {
  return (
    <PageShell title="EmptyState" section="Components" description="Explains why a region has no content and offers a next step.">
      <Example align="stretch" code={`<EmptyState
  icon={<Icon name="inbox" size="lg" />}
  title="No messages"
  description="When you receive messages they will show up here."
  action={<Button>Compose</Button>}
/>`}>
        <EmptyState icon={<Icon name="inbox" size="lg" />} title="No messages" description="When you receive messages they will show up here." action={<Button>Compose</Button>} />
      </Example>

      <Section title="Usage">
        <Code code={`import { EmptyState } from "@neaguio/design-system";

<EmptyState title="No results" />`} />
      </Section>

      <Section title="Minimal" description="A title alone is enough when no action applies.">
        <Example align="stretch" code={`<EmptyState title="No results" />`}>
          <EmptyState title="No results" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Explain what the area is for.", "Offer a clear next action."]}
          dont={["Use it for errors; use ErrorMessage or Note.", "Show it while loading."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Title is an h3; adjust surrounding heading levels as needed.</li>
          <li>The icon is hidden from assistive tech.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
