import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { ToggleGroup } from "../../../components/ToggleGroup";

const props: PropRow[] = [
  ["items", "{ value, label, disabled?, aria-label? }[]", "required", "The toggle buttons."],
  ["type", '"single" | "multiple"', '"single"', "One pressed item at a time, or any number."],
  ["value", "string | string[]", "-", "Pressed value (controlled); an array when multiple. Passing it, even as undefined (nothing pressed), makes the group controlled."],
  ["defaultValue", "string | string[]", "-", "Initial pressed value when uncontrolled."],
  ["onChange", "(value: string | string[] | undefined) => void", "-", "string (undefined when cleared) for single, string[] for multiple."],
  ["variant", '"default" | "outline"', '"default"', "Outline adds borders."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Item height, padding and font size."],
  ["orientation", '"horizontal" | "vertical"', '"horizontal"', "Layout and arrow-key axis."],
  ["disabled", "boolean", "false", "Disables every item."],
  ["...rest", "div attributes", "-", "aria-label, class, style and so on, on the group."],
];

const text = [
  { value: "bold", label: <b>B</b>, "aria-label": "Bold" },
  { value: "italic", label: <i>I</i>, "aria-label": "Italic" },
  { value: "underline", label: <u>U</u>, "aria-label": "Underline" },
];
const align = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
];

const textCode = `const text = [
  { value: "bold", label: <b>B</b>, "aria-label": "Bold" },
  { value: "italic", label: <i>I</i>, "aria-label": "Italic" },
  { value: "underline", label: <u>U</u>, "aria-label": "Underline" },
];`;

const alignCode = `const align = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
];`;

export default function ToggleGroupPage() {
  const [fmt, setFmt] = createSignal<string[]>(["bold"]);
  const [al, setAl] = createSignal<string | undefined>("left");
  return (
    <PageShell title="Toggle group" section="Components" description="A set of toggle buttons that share one selection, for related view or formatting options in a toolbar.">
      <Example code={`${alignCode}

<ToggleGroup items={align} defaultValue="left" aria-label="Alignment" />`}>
        <ToggleGroup items={align} defaultValue="left" aria-label="Alignment" />
      </Example>

      <Section title="Usage">
        <Code code={`import { ToggleGroup } from "@neaguio/design-system";

<ToggleGroup items={items} value={value()} onChange={setValue} aria-label="Alignment" />`} />
      </Section>

      <Section title="Single" description={<>One pressed item at a time; <code>onChange</code> receives <code>undefined</code> when cleared.</>}>
        <Example code={`const [al, setAl] = createSignal<string | undefined>("left");

<ToggleGroup items={align} value={al()} onChange={setAl} aria-label="Alignment" />
<span>Selected: <code>{al() ?? "none"}</code></span>`}>
          <ToggleGroup items={align} value={al()} onChange={setAl} aria-label="Alignment" />
          <span>Selected: <code>{al() ?? "none"}</code></span>
        </Example>
      </Section>

      <Section title="Multiple" description={<>Any number of items can be pressed; <code>value</code> is an array.</>}>
        <Example code={`${textCode}

const [fmt, setFmt] = createSignal<string[]>(["bold"]);

<ToggleGroup type="multiple" items={text} value={fmt()} onChange={setFmt}
  variant="outline" aria-label="Text formatting" />
<span>Selected: <code>{fmt().join(", ") || "none"}</code></span>`}>
          <ToggleGroup type="multiple" items={text} value={fmt()} onChange={setFmt} aria-label="Text formatting" variant="outline" />
          <span>Selected: <code>{fmt().join(", ") || "none"}</code></span>
        </Example>
      </Section>

      <Section title="Sizes">
        <Example code={`<ToggleGroup size="sm" items={align} defaultValue="center" variant="outline" aria-label="Alignment sm" />
<ToggleGroup size="md" items={align} defaultValue="center" variant="outline" aria-label="Alignment md" />
<ToggleGroup size="lg" items={align} defaultValue="center" variant="outline" aria-label="Alignment lg" />`}>
          <For each={["sm", "md", "lg"] as const}>{(s) => <ToggleGroup size={s} items={align} defaultValue="center" variant="outline" aria-label={`Alignment ${s}`} />}</For>
        </Example>
      </Section>

      <Section title="Vertical">
        <Example code={`<ToggleGroup orientation="vertical" variant="outline" items={align} defaultValue="right" aria-label="Alignment vertical" />`}>
          <ToggleGroup orientation="vertical" variant="outline" items={align} defaultValue="right" aria-label="Alignment vertical" />
        </Example>
      </Section>

      <Section title="Disabled" description="Disable the whole group, or a single item.">
        <Example code={`<ToggleGroup disabled items={align} defaultValue="left" aria-label="Disabled group" />
<ToggleGroup items={[...align.slice(0, 2), { value: "right", label: "Right", disabled: true }]} aria-label="Disabled item" />`}>
          <ToggleGroup disabled items={align} defaultValue="left" aria-label="Disabled group" />
          <ToggleGroup items={[...align.slice(0, 2), { value: "right", label: "Right", disabled: true }]} aria-label="Disabled item" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[<>Give the group an <code>aria-label</code> describing what it controls.</>, <>Add <code>aria-label</code> to icon-only items.</>]}
          dont={["Use it for navigation between views; use Tabs.", "Use it for a single independent on/off option; use Toggle."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The container has <code>role="group"</code>; each item is a button with <code>aria-pressed</code>.</li>
          <li>The group is one tab stop: the last focused item, else the first pressed one, else the first enabled one. Arrow keys move focus along the orientation and wrap around (Left and Right follow the visual order in right-to-left layouts); Home and End jump to the ends.</li>
          <li>Space and Enter toggle the focused item; disabled items are skipped.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
