import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Choicebox } from "../../../../packages/core/src/components/Choicebox";

const opts = [
  { value: "hobby", label: "Hobby", description: "For personal projects." },
  { value: "pro", label: "Pro", description: "For teams shipping to production." },
  { value: "ent", label: "Enterprise", description: "Contact sales.", disabled: true },
];

const props: PropRow[] = [
  ["options", "ChoiceboxOption[]", "required", "The cards: value (submitted and reported), label (the title), optional description and disabled. Entries without a usable value or a non-blank label, and duplicate values, draw nothing; a non-array reads as no options."],
  ["label", "JSX.Element", "-", "Group label and accessible name (Choicebox takes no aria-label)."],
  ["value", "string[]", "-", "Selected values (controlled); single mode holds at most one (the first usable value wins). Non-arrays, unknown and duplicate values drop out."],
  ["defaultValue", "string[]", "[]", "Initial selection when uncontrolled."],
  ["multiple", "boolean", "false", "Checkbox behavior instead of radio. Only boolean true counts."],
  ["disabled", "boolean", "false", "Disables every card. Only boolean true counts."],
  ["name", "string", "generated", "Form field name; each picked card submits its value under it. A blank or non-string one reads as the generated name."],
  ["class", "string", "-", "Extra class names on the root; no other attributes are forwarded. Only a non-blank string counts."],
  ["onChange", "(value: string[]) => void", "-", "Called with the new selection on each pick, also when controlled. In single mode a pick can be changed but not cleared."],
];

export default function ChoiceboxPage() {
  const [v, setV] = createSignal<string[]>(["pro"]);
  return (
    <PageShell title="Choicebox" section="Components" description="Options as large selectable cards with a title and description, for choices that need explaining.">
      <Example align="stretch" code={`const opts = [
  { value: "hobby", label: "Hobby", description: "For personal projects." },
  { value: "pro", label: "Pro", description: "For teams shipping to production." },
  { value: "ent", label: "Enterprise", description: "Contact sales.", disabled: true },
];
const [v, setV] = createSignal(["pro"]);

<Choicebox label="Plan" options={opts} value={v()} onChange={setV} />`}>
        <Choicebox label="Plan" options={opts} value={v()} onChange={setV} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Choicebox } from "@neaguio/design-system";

const opts = [
  { value: "hobby", label: "Hobby", description: "For personal projects." },
  { value: "pro", label: "Pro", description: "For teams." },
];

<Choicebox label="Plan" options={opts} defaultValue={["pro"]} />`} />
      </Section>

      <Section title="Multiple choice" description={<>Set <code>multiple</code> to let people pick more than one card.</>}>
        <Example align="stretch" code={`<Choicebox
  multiple
  label="Add-ons"
  defaultValue={["a"]}
  options={[
    { value: "a", label: "Analytics" },
    { value: "b", label: "Backups", description: "Daily snapshots." },
  ]}
/>`}>
          <Choicebox multiple label="Add-ons" defaultValue={["a"]}
            options={[{ value: "a", label: "Analytics" }, { value: "b", label: "Backups", description: "Daily snapshots." }]} />
        </Example>
      </Section>

      <Section title="Long words" description="A word that does not fit (a URL in a title or description) breaks inside the card instead of pushing the mark out or spilling past the border.">
        <Example align="stretch" code={`<Choicebox label="Project" options={[
  { value: "long", label: "https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", description: "Hosted at https://example.com/cccccccccccccccccccccccccccccccccccccccc/dddddddddddddddddddddddddddddddddddddddd" },
  { value: "short", label: "Short", description: "Fits easily." },
]} />`}>
          <Choicebox label="Project" options={[
            { value: "long", label: "https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", description: "Hosted at https://example.com/cccccccccccccccccccccccccccccccccccccccc/dddddddddddddddddddddddddddddddddddddddd" },
            { value: "short", label: "Short", description: "Fits easily." },
          ]} />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a 160px host the grid drops to one card per row and a long unbreakable title breaks inside the card instead of pushing the mark out.">
        <Example code={`<div style={{ width: "160px" }}>
  <Choicebox label="Project" options={[
    { value: "long", label: "https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" },
  ]} />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Choicebox label="Project" options={[
              { value: "long", label: "https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" },
            ]} />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep descriptions to one short line.", "Use it for a few high-impact choices such as plans."]}
          dont={["Mix single and multiple choice in one group.", "Use it for long lists; use Select or Combobox."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Each card wraps a native radio or checkbox, so the entire card is the click target.</li>
          <li>The group is a <code>radiogroup</code> (a <code>group</code> with <code>multiple</code>), named by <code>label</code> when there is one.</li>
          <li>Arrow keys move the pick between radios; Space toggles a checkbox.</li>
          <li>Selection is conveyed by the checked state and the mark (a thick ring on a radio, a check on a checkbox), not color alone; the focus ring surrounds the card.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
