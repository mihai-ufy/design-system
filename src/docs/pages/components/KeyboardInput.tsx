import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { KeyboardInput } from "../../../../packages/core/src/components/KeyboardInput";

const props: PropRow[] = [
  ["keys", "string[]", "-", "Renders one keycap per key; overrides children."],
  ["size", '"sm" | "md"', '"md"', "Keycap size."],
  ["class", "string", "-", "Extra class names."],
];

export default function KeyboardInputPage() {
  return (
    <PageShell title="Keyboard input" section="Components" description="Renders a key or shortcut as a keycap.">
      <Example code={`<KeyboardInput keys={["⌘", "K"]} />`}>
        <KeyboardInput keys={["⌘", "K"]} />
      </Example>

      <Section title="Usage">
        <Code code={`import { KeyboardInput } from "@neaguio/design-system";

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

      <Section title="Long keys and narrow hosts" description="A keycap stays on one line and a combo wraps inside its host instead of pushing past it.">
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <KeyboardInput keys={["Control", "Shift", "Option", "Command", "Print Screen"]} />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <KeyboardInput keys={["Control", "Shift", "Option", "Command", "Print Screen"]} />
          </div>
        </Example>
      </Section>

      <Section title="In text" description="Keycaps sit on the text baseline, so they can be used inline in hints and tooltips.">
        <Example code={`<p>Press <KeyboardInput size="sm" keys={["⌘", "K"]} /> to open the command menu.</p>`}>
          <p>Press <KeyboardInput size="sm" keys={["⌘", "K"]} /> to open the command menu.</p>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Show platform-appropriate keys (⌘ on macOS, Ctrl elsewhere).", "Use the small size inline in text and menus."]}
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
