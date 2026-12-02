import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Browser } from "../../../components/Browser";

const props: PropRow[] = [
  ["url", "string", "-", "Address shown in the toolbar."],
  ["children", "JSX.Element", "-", "Window content."],
  ["class", "string", "-", "Extra class names."],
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
        <Code code={`import { Browser } from "@mihai-ufy/design-system";

<Browser url="example.com">…</Browser>`} />
      </Section>

      <Section title="Without address" description={<>Omit <code>url</code> to show only the window chrome.</>}>
        <Example align="stretch" code={`<Browser>Content only.</Browser>`}>
          <Browser>Content only.</Browser>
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
          <li>The toolbar is decorative and hidden from assistive tech; content remains fully accessible.</li>
          <li>Pass your own <code>role</code> or <code>aria-label</code> to name the region if needed.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
