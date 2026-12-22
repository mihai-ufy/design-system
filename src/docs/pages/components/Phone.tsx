import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Phone } from "../../../../packages/core/src/components/Phone";
import { Skeleton } from "../../../../packages/core/src/components/Skeleton";
import { Text } from "../../../../packages/core/src/components/Text";
import "./Phone.css";

const Row = () => (
  <div class="phn__row">
    <Skeleton shape="circle" width={32} />
    <div class="phn__lines"><Skeleton width="70%" /><Skeleton width="90%" /></div>
  </div>
);

const props: PropRow[] = [
  ["width", "number", "240", "Frame width in px; the height follows a 9:19 ratio, and the frame shrinks to fit a narrower container. A non-finite or non-positive value reads as 240; below 120 clamps up to 120 and above 480 clamps down to 480."],
  ["children", "JSX.Element", "-", "Content of the screen, which scrolls when it is taller than the frame."],
  ["class / …", "string / div attributes", "-", "Extra class names; other attributes go on the root <div>, and an object style is merged with the width."],
];

export default function PhonePage() {
  return (
    <PageShell title="Phone" section="Components" description="Frames mobile content in a device outline.">
      <Example code={`const Row = () => (
  <div>
    <Skeleton shape="circle" width={32} />
    <div><Skeleton width="70%" /><Skeleton width="90%" /></div>
  </div>
);

<Phone>
  <p>Inbox</p>
  <Row /><Row /><Row /><Row />
</Phone>`}>
        <Phone>
          <div class="phn__screen">
            <p class="phn__title">Inbox</p>
            <Row /><Row /><Row /><Row />
          </div>
        </Phone>
      </Example>

      <Section title="Usage">
        <Code code={`import { Phone } from "@neaguio/design-system";

<Phone width={240}>Mobile screen content</Phone>`} />
      </Section>

      <Section title="Width" description={<>Set <code>width</code> in px; the height follows a 9:19 ratio.</>}>
        <Example code={`<Phone width={180}>Smaller</Phone>`}>
          <Phone width={180}>Smaller</Phone>
        </Example>
      </Section>

      <Section title="Narrow hosts" description="A 240px frame in a 160px host shrinks to the host instead of pushing past it, and a long unbreakable word breaks inside the screen instead of scrolling it sideways.">
        <Example code={`<div style={{ width: "160px" }}>
  <Phone>
    <Text>supercalifragilisticexpialidocioussupercalifragilisticexpialidocious</Text>
  </Phone>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Phone>
              <Text>supercalifragilisticexpialidocioussupercalifragilisticexpialidocious</Text>
            </Phone>
          </div>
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
          <li>The frame adds no role or name: screen content reads in DOM order and scrolls inside the screen when it is taller than the frame.</li>
          <li>To name the frame, pass a <code>role</code> such as <code>"figure"</code> with an <code>aria-label</code>; an <code>aria-label</code> alone is not allowed on a plain <code>div</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
