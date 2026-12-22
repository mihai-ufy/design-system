import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { DirectionProvider, useDirection } from "../../../../packages/core/src/components/Direction";

const props: PropRow[] = [
  ["direction", '"ltr" | "rtl"', 'inherited, else "ltr"', "Text direction for the subtree: the wrapper's dir and what useDirection() returns inside. Without it (or with any other value), a parent provider's direction (an ancestor's dir attribute isn't read), else \"ltr\"."],
  ["class", "string", "-", "Extra class names on the wrapper (a non-string class draws none). It is display: contents, so it draws no box of its own."],
  ["children", "JSX.Element", "-", "Content rendered inside the wrapper."],
  ["...rest", "div attributes", "-", "lang, id, data-* and so on go on the wrapper; dir always comes from direction."],
];

const hookRows: PropRow[] = [
  ["useDirection()", '() => "ltr" | "rtl"', '"ltr"', "Accessor for the nearest provider's direction, \"ltr\" outside any provider. It doesn't read dir attributes."],
];

function Current() {
  const d = useDirection();
  return <span>Current direction: <code>{d()}</code></span>;
}

export default function DirectionPage() {
  return (
    <PageShell title="Direction" section="Components" description={<>Sets the text direction for a subtree and exposes it through <code>useDirection()</code>.</>}>
      <Example layout="column" minHeight={160} code={`function Current() {
  const dir = useDirection();
  return <span>Current direction: <code>{dir()}</code></span>;
}

<DirectionProvider direction="ltr">
  <Current />
  <span>Hello, world.</span>
</DirectionProvider>`}>
        <DirectionProvider direction="ltr">
          <Current /><span>Hello, world.</span>
        </DirectionProvider>
      </Example>

      <Section title="Usage">
        <Code code={`import { DirectionProvider, useDirection } from "@neaguio/design-system";

function Current() {
  const dir = useDirection();
  return <span>{dir()}</span>;
}

<DirectionProvider direction="rtl"><Current /></DirectionProvider>`} />
      </Section>

      <Section title="Right to left" description={<><code>useDirection()</code> returns an accessor, so call it: <code>dir()</code>.</>}>
        <Example layout="column" minHeight={160} code={`<DirectionProvider direction="rtl">
  <Current />
  <span>مرحبا بالعالم</span>
</DirectionProvider>`}>
          <DirectionProvider direction="rtl">
            <Current /><span>مرحبا بالعالم</span>
          </DirectionProvider>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Wrap the app or a localized region once and read the value with the hook; portaled overlays (menus, popovers, tooltips, dialogs) read it too.", <>Use logical CSS properties (<code>margin-inline-start</code>) so layouts flip automatically.</>]}
          dont={["Nest providers needlessly; children inherit the parent direction.", <>Expect <code>useDirection()</code> to see <code>&lt;html dir="rtl"&gt;</code>: only providers count.</>]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders a native <code>dir</code> attribute so browsers and assistive tech apply bidi handling.</li>
          <li>The wrapper uses <code>display: contents</code> and adds no landmark or role.</li>
          <li>Set the <code>lang</code> attribute alongside direction for correct pronunciation.</li>
        </ul>
        <p>To check every component right to left, open these docs with <a href="?dir=rtl#/components/direction"><code>?dir=rtl</code></a> in the URL.</p>
      </Section>

      <Section title="API reference">
        <SubSection title="DirectionProvider">
          <PropsTable rows={props} />
        </SubSection>
        <SubSection title="useDirection">
          <PropsTable rows={hookRows} />
        </SubSection>
      </Section>
    </PageShell>
  );
}
