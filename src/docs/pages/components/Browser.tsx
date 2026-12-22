import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Browser } from "../../../../packages/core/src/components/Browser";
import { Text } from "../../../../packages/core/src/components/Text";

const props: PropRow[] = [
  ["url", "string", "-", "Address shown in the toolbar; without it the toolbar shows only the dots. Only a non-blank string counts (trimmed); anything else draws no pill."],
  ["children", "JSX.Element", "-", "Window content, in a padded body."],
  ["class / …", "string / div attributes", "-", "Extra class names; other attributes go on the root <div>."],
];

export default function BrowserPage() {
  return (
    <PageShell title="Browser" section="Components" description="Wraps content in a browser window frame for showing pages or screenshots.">
      <Example align="stretch" code={`<Browser url="example.com/dashboard">
  Hello from inside the browser frame.
</Browser>`}>
        <Browser url="example.com/dashboard">Hello from inside the browser frame.</Browser>
      </Example>

      <Section title="Usage">
        <Code code={`import { Browser } from "@neaguio/design-system";

<Browser url="example.com">…</Browser>`} />
      </Section>

      <Section title="Without address" description={<>Omit <code>url</code> to show only the window chrome.</>}>
        <Example align="stretch" code={`<Browser>Content only.</Browser>`}>
          <Browser>Content only.</Browser>
        </Example>
      </Section>

      <Section title="Narrow hosts" description="A frame in a 160px host stays inside it: the address ellipsizes and a long unbreakable word breaks inside the body instead of scrolling sideways.">
        <Example code={`<div style={{ width: "160px" }}>
  <Browser url="https://supercalifragilisticexpialidocious.example.com/very/long/path">
    <Text>supercalifragilisticexpialidocioussupercalifragilisticexpialidocious</Text>
  </Browser>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Browser url="https://supercalifragilisticexpialidocious.example.com/very/long/path">
              <Text>supercalifragilisticexpialidocioussupercalifragilisticexpialidocious</Text>
            </Browser>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it to present product pages or screenshots."]}
          dont={["Put critical interactive controls in it as if it were a real window."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The toolbar, address included, is decorative and hidden from assistive tech; content remains fully accessible.</li>
          <li>To name the frame, pass a <code>role</code> such as <code>"figure"</code> with an <code>aria-label</code>; an <code>aria-label</code> alone is not allowed on a plain <code>div</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
