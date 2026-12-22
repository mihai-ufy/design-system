import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Feedback } from "../../../../packages/core/src/components/Feedback";

const props: PropRow[] = [
  ["onSubmit", "(rating: number, comment: string) => void", "-", 'Called on send with the rating (1 "Very unhappy" to 5 "Very happy") and the comment ("" if empty).'],
  ["label", "string", '"How was your experience?"', "Title above the ratings; also names the radiogroup. A blank or non-string one reads as the default."],
  ["placeholder", "string", '"Tell us more (optional)"', "Placeholder of the comment field; a blank or non-string one reads as the default."],
  ["class", "string", "-", "Extra class names on the root <form>."],
  ["...rest", "form attributes", "-", "Forwarded to the <form> (id, aria-*, data-* and so on); children are ignored."],
];

export default function FeedbackPage() {
  return (
    <PageShell title="Feedback" section="Components" description="Collects a quick 1-5 rating and an optional comment.">
      <Example code={`<Feedback onSubmit={(rating, comment) => send(rating, comment)} />`}>
        <Feedback />
      </Example>

      <Section title="Narrow hosts" description="In a host narrower than the five faces, the ratings wrap and the card caps at its host instead of pushing past it.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Feedback label="How was your experience with averylongunbreakableword?" />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Feedback label="How was your experience with averylongunbreakableword?" />
          </div>
        </Example>
      </Section>

      <Section title="Usage">
        <Code code={`import { Feedback } from "@neaguio/design-system";

<Feedback label="How was checkout?" onSubmit={(rating, comment) => send(rating, comment)} />`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Place it at the end of a flow or page."]}
          dont={["Ask more than one question.", "Show it repeatedly after dismissal."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The five ratings are a radiogroup named by the title: icon buttons with <code>role="radio"</code> and an <code>aria-label</code> each, "Very unhappy" to "Very happy".</li>
          <li>Only the picked rating (the first one before any pick) is a Tab stop; arrow keys move the pick and focus, wrapping, with Left/Right swapped in RTL; Home and End pick the first and last rating.</li>
          <li>The comment field is named "Comment"; "Send feedback" is disabled until a rating is picked.</li>
          <li>Once sent, the form is replaced by "Thanks for your feedback!" in a <code>role="status"</code> paragraph, and focus moves to it.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
