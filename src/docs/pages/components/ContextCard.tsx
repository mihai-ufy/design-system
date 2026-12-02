import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { ContextCard } from "../../../components/ContextCard";

const props: PropRow[] = [
  ["children", "JSX.Element", "required", "Trigger content."],
  ["content", "JSX.Element", "required", "Card content."],
  ["href", "string", "-", "Link target of the trigger."],
  ["placement", "'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'top-end' | 'right' | 'left' | 'start' | 'end'", "'bottom-start'", "Preferred side; start and end follow the text direction."],
  ["openDelay", "number", "300", "Milliseconds before opening."],
  ["closeDelay", "number", "200", "Milliseconds before closing."],
];

export default function ContextCardPage() {
  return (
    <PageShell title="Context card" section="Components" description="Reveals a preview of related information when a link is hovered or focused, like a user profile or reference summary.">
      <Example minHeight={260} code={`<ContextCard
  href="#/components/context-card"
  content={<><strong>Ada Lovelace</strong><br />Design systems engineer.</>}
>
  @ada
</ContextCard>`}>
        <span>Maintained by <ContextCard href="#/components/context-card" content={<><strong>Ada Lovelace</strong><br />Design systems engineer.</>}>@ada</ContextCard>.</span>
      </Example>

      <Section title="Usage">
        <Code code={`import { ContextCard } from "@neaguio/design-system";

<ContextCard href="/users/ada" content="Design systems engineer.">@ada</ContextCard>`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep it a non-essential preview of something the link already leads to."]}
          dont={["Put required actions or forms inside; touch users cannot hover.", "Use it for plain labels; use Tooltip."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Opens on keyboard focus as well as hover, and closes on Escape.</li>
          <li>While it is open, Tab from the trigger moves to the links in the card, then on to the rest of the page.</li>
          <li>Content is supplementary: the trigger link must work on its own.</li>
          <li>Not available on touch; the link navigates instead.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
