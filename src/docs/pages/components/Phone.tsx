import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Phone } from "../../../components/Phone";
import { Skeleton } from "../../../components/Skeleton";
import "./Phone.css";

const Row = () => (
  <div class="phn__row">
    <Skeleton shape="circle" width={32} />
    <div class="phn__lines"><Skeleton width="70%" /><Skeleton width="90%" /></div>
  </div>
);

const props: PropRow[] = [
  ["width", "number", "240", "Frame width in px; height follows a 9:19 ratio."],
  ["children", "JSX.Element", "-", "Screen content."],
  ["class", "string", "-", "Extra class names."],
];

export default function PhonePage() {
  return (
    <PageShell title="Phone" section="Components" description="Frames mobile content in a device outline.">
      <Example code={`<Phone>
  <InboxScreen />
</Phone>`}>
        <Phone>
          <div class="phn__screen">
            <p class="phn__title">Inbox</p>
            <Row /><Row /><Row /><Row />
          </div>
        </Phone>
      </Example>

      <Section title="Usage">
        <Code code={`import { Phone } from "@mihai-ufy/design-system";

<Phone width={240}>Mobile screen content</Phone>`} />
      </Section>

      <Section title="Width" description={<>Set <code>width</code> in px; the height follows a 9:19 ratio.</>}>
        <Example code={`<Phone width={180}>Smaller</Phone>`}>
          <Phone width={180}>Smaller</Phone>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it to preview mobile layouts."]}
          dont={["Rely on the frame size for responsive testing."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The notch is decorative and hidden from assistive tech.</li>
          <li>Screen content is a normal scrollable region in the DOM order.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
