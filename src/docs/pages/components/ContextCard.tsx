import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { ContextCard } from "../../../../packages/core/src/components/ContextCard";

const props: PropRow[] = [
  ["children", "JSX.Element", "required", "Trigger content."],
  ["content", "JSX.Element", "required", "Card content."],
  ["href", "string", "-", "Link target of the trigger. Without it the trigger is a button instead of a link, and still takes keyboard focus."],
  ["placement", "'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'top-end' | 'right' | 'left' | 'start' | 'end'", "'bottom-start'", "Preferred side; start and end follow the text direction."],
  ["openDelay", "number", "300", "Milliseconds before opening, on hover or focus."],
  ["closeDelay", "number", "200", "Milliseconds before closing once the pointer and focus have left the trigger and card."],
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

      <Example minHeight={120} code={`<ContextCard content={<><strong>Ada Lovelace</strong><br />Design systems engineer.</>}>
  @ada
</ContextCard>`}>
        <span>Maintained by <ContextCard content={<><strong>Ada Lovelace</strong><br />Design systems engineer.</>}>@ada</ContextCard> (no link: the trigger is a button).</span>
      </Example>

      <Example minHeight={120} code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <ContextCard href="/users/ada" content={<>Design systems engineer. <a href="/users/ada">https://example.com/users/ada-lovelace</a></>}>
    @ada-lovelace-the-design-systems-engineer
  </ContextCard>
</div>`}>
        <div style={{ width: "200px", "max-width": "100%" }}>
          <ContextCard href="/users/ada" content={<>Design systems engineer. <a href="/users/ada">https://example.com/users/ada-lovelace</a></>}>@ada-lovelace-the-design-systems-engineer</ContextCard>
        </div>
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
          <li>Opens on keyboard focus as well as hover, and closes on Escape or a press outside. Without an <code>href</code> the trigger is a button and still takes focus, so keyboard users can open the card too.</li>
          <li>While it is open, Tab from the trigger moves to the links in the card, then on to the rest of the page.</li>
          <li>Content is supplementary and not announced with the trigger (unlike a Tooltip, it sets no <code>aria-describedby</code>): the trigger link must work on its own.</li>
          <li>Touch has no hover: a tap follows the link. Browsers that focus a link on tap (Chrome) also open the card from that focus, after <code>openDelay</code>, if the page stays.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
