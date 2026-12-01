import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { KeyboardInput } from "../../../components/KeyboardInput";

const props: PropRow[] = [
  ["keys", "string[]", "-", "Renders one keycap per key; overrides children."],
  ["size", '"sm" | "md"', '"md"', "Keycap size."],
  ["class", "string", "-", "Extra class names."],
];

export default function KeyboardInputPage() {
  return (
    <PageShell title="KeyboardInput" section="Components" description="Renders a key or shortcut as a keycap.">
      <Example code={`<KeyboardInput keys={["⌘", "K"]} />`}>
        <KeyboardInput keys={["⌘", "K"]} />
      </Example>

      <Section title="Usage">
        <Code code={`import { KeyboardInput } from "design-system";

<KeyboardInput>Esc</KeyboardInput>`} />
      </Section>

      <Section title="Keys and sizes" description={<>Pass <code>keys</code> for a shortcut, or children for a single key.</>}>
        <Example code={`<KeyboardInput>Esc</KeyboardInput>
<KeyboardInput keys={["⌘", "K"]} />
<KeyboardInput size="sm" keys={["Ctrl", "Shift", "P"]} />`}>
          <KeyboardInput>Esc</KeyboardInput>
          <KeyboardInput keys={["⌘", "K"]} />
          <KeyboardInput size="sm" keys={["Ctrl", "Shift", "P"]} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Show platform-appropriate keys."]}
          dont={["Use it for clickable buttons; it is not interactive."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Uses the semantic <code>kbd</code> element.</li>
          <li>Prefer words like "Command" in surrounding text when symbols may be unclear.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
