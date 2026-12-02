import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Feedback } from "../../../components/Feedback";

const props: PropRow[] = [
  ["onSubmit", "(rating: number, comment: string) => void", "-", "Called with a 1-5 rating."],
  ["label", "string", '"How was your experience?"', "Heading."],
  ["placeholder", "string", '"Tell us more (optional)"', "Comment placeholder."],
];

export default function FeedbackPage() {
  return (
    <PageShell title="Feedback" section="Components" description="Collects a quick 1-5 rating and an optional comment.">
      <Example code={`<Feedback onSubmit={(rating, comment) => send(rating, comment)} />`}>
        <Feedback onSubmit={(r, c) => console.log(r, c)} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Feedback } from "@mihai-ufy/design-system";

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
          <li>Ratings form a radiogroup of buttons with text labels.</li>
          <li>Submit is disabled until a rating is chosen.</li>
          <li>Confirmation is announced via <code>role="status"</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
