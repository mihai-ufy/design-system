import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Chip, type ChipProps } from "../../../../packages/core/src/components/Chip";
import { Avatar } from "../../../../packages/core/src/components/Avatar";

const tones: NonNullable<ChipProps["tone"]>[] = ["neutral", "info", "success", "warning", "danger", "solid", "outline"];
const sizes: NonNullable<ChipProps["size"]>[] = ["sm", "md", "lg"];

const props: PropRow[] = [
  ["tone", '"neutral" | "info" | "success" | "warning" | "danger" | "solid" | "outline"', '"neutral"', "Color treatment."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Chip size."],
  ["icon", "JSX.Element", "-", "Leading icon. `avatar` wins when both are given."],
  ["avatar", "JSX.Element", "-", "Leading avatar element (usually an `Avatar`). Wins over `icon`."],
  ["selectable", "boolean", "false", "Only `true` counts: the label toggles `selected` (`aria-pressed`)."],
  ["selected", "boolean", "-", "Selected state; setting it makes the chip controlled."],
  ["defaultSelected", "boolean", "false", "Initial selected state when uncontrolled."],
  ["onSelectedChange", "(selected: boolean) => void", "-", "Called with the new selected state, also when controlled."],
  ["onClick", "JSX.EventHandler<HTMLButtonElement, MouseEvent>", "-", "Pressing the label; its presence (or `selectable`) makes the label a button."],
  ["onDelete", "() => void", "-", "Renders a delete button that calls this."],
  ["disabled", "boolean", "false", "Only `true` counts; disables the label and delete buttons."],
  ["children", "JSX.Element", "-", "Chip label. A blank one draws nothing."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "span attributes", "-", "id, title, role, aria-*, data-* and so on go to the root `<span>`."],
];

function Filters() {
  const [active, setActive] = createSignal<string[]>(["typescript"]);
  const toggle = (v: string) =>
    setActive((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]));
  return (
    <div style={{ display: "flex", gap: "var(--ds-space-2)", "flex-wrap": "wrap" }}>
      <For each={["typescript", "solid", "css", "tests"]}>
        {(v) => (
          <Chip selectable selected={active().includes(v)} onSelectedChange={() => toggle(v)}>
            {v}
          </Chip>
        )}
      </For>
    </div>
  );
}

function Tags() {
  const [tags, setTags] = createSignal(["react", "solid", "vue"]);
  return (
    <div style={{ display: "flex", gap: "var(--ds-space-2)", "flex-wrap": "wrap" }}>
      <For each={tags()}>
        {(tag) => (
          <Chip tone="info" onDelete={() => setTags((cur) => cur.filter((t) => t !== tag))}>
            {tag}
          </Chip>
        )}
      </For>
    </div>
  );
}

export default function ChipPage() {
  return (
    <PageShell title="Chip" section="Components" description="An interactive label: clickable, selectable and deletable, with an optional leading icon or avatar. For a display-only label use Badge.">
      <Example code={`<Chip tone="info" onDelete={() => remove(tag)}>{tag}</Chip>`}>
        <Chip tone="info" onDelete={() => {}}>typescript</Chip>
        <Chip tone="success">ready</Chip>
        <Chip>plain</Chip>
      </Example>

      <Section title="Usage">
        <Code code={`import { Chip } from "@neaguio/design-system";

<Chip tone="info" selectable onDelete={() => remove(tag)}>{tag}</Chip>`} />
      </Section>

      <Section title="Tones">
        <Example code={`<Chip tone="neutral">neutral</Chip>
<Chip tone="info">info</Chip>
<Chip tone="success">success</Chip>
<Chip tone="warning">warning</Chip>
<Chip tone="danger">danger</Chip>
<Chip tone="solid">solid</Chip>
<Chip tone="outline">outline</Chip>`}>
          <For each={tones}>{(t) => <Chip tone={t}>{t}</Chip>}</For>
        </Example>
      </Section>

      <Section title="Sizes">
        <Example code={`<Chip size="sm">sm</Chip>
<Chip size="md">md</Chip>
<Chip size="lg">lg</Chip>`}>
          <For each={sizes}>{(s) => <Chip size={s}>{s}</Chip>}</For>
        </Example>
      </Section>

      <Section title="Selectable" description="A selectable chip toggles `aria-pressed` and reports the new state with `onSelectedChange`.">
        <Example code={`<Chip selectable selected={active()} onSelectedChange={setActive}>typescript</Chip>`}>
          <Filters />
        </Example>
      </Section>

      <Section title="Deletable" description="Pass `onDelete` to render a named delete button; deleting does not call `onClick`.">
        <Example code={`<Chip tone="info" onDelete={() => remove(tag)}>{tag}</Chip>`}>
          <Tags />
        </Example>
      </Section>

      <Section title="With an avatar or icon">
        <Example code={`<Chip avatar={<Avatar name="Ada Lovelace" size="sm" />}>Ada</Chip>`}>
          <Chip avatar={<Avatar name="Ada Lovelace" size="sm" />}>Ada</Chip>
          <Chip icon={<span aria-hidden="true">★</span>}>Featured</Chip>
        </Example>
      </Section>

      <Section title="Disabled">
        <Example code={`<Chip selectable disabled>locked</Chip>
<Chip onDelete={() => {}} disabled>locked</Chip>`}>
          <Chip selectable disabled>locked</Chip>
          <Chip onDelete={() => {}} disabled>locked</Chip>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use tones consistently for the same meaning.", "Keep labels to one or two words.", "Name the delete action by the label it removes."]}
          dont={["Use a chip as a primary action (use Button).", "Put sentences in a chip.", "Rely on color alone to convey state."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>A plain chip is not focusable. With `onClick` or `selectable`, the label is a real button; a selectable chip exposes `aria-pressed`.</li>
          <li>The delete button is named after its label ("Remove React"); give the chip a text label so the name is meaningful.</li>
          <li>State must be readable from the text, not only the color.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
