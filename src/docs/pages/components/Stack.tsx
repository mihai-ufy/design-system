import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Stack } from "../../../../packages/core/src/components/Stack";
import "./Stack.css";

const props: PropRow[] = [
  ["direction", "\"row\" | \"column\"", "\"column\"", "Main axis. An unknown value reads as \"column\"."],
  ["gap", "1 | 2 | 3 | 4 | 5 | 6", "3", "Space between children, a step of the --ds-space-* scale. A value that is not a whole 1…6 reads as 3."],
  ["align", "\"start\" | \"center\" | \"end\" | \"stretch\"", "\"stretch\"", "Cross-axis alignment (align-items). An unknown value reads as \"stretch\"."],
  ["justify", "\"start\" | \"center\" | \"end\" | \"between\"", "\"start\"", "Main-axis distribution (justify-content; between is space-between). An unknown value reads as \"start\"."],
  ["wrap", "boolean", "false", "Let children wrap onto new lines. Only boolean `true` counts."],
  ["class", "string", "-", "Extra class names. A blank or non-string class draws none."],
  ["...rest", "div attributes", "-", "Forwarded to the div: id, role, aria-*, data-*, handlers. A string or object style is merged with the gap, and the gap step wins over a `--ds-stack-gap` in the caller's style."],
];

export default function StackPage() {
  return (
    <PageShell title="Stack" section="Components" description="Lays out children in a row or column with consistent spacing.">
      <Example align="stretch" code={`<Stack gap={2}>
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
</Stack>`}>
        <Stack gap={2}><div class="stk__box">One</div><div class="stk__box">Two</div><div class="stk__box">Three</div></Stack>
      </Example>

      <Section title="Usage">
        <Code code={`import { Stack } from "@neaguio/design-system";

<Stack direction="row" gap={4} align="center">…</Stack>`} />
      </Section>

      <Section title="Row" description={<>Set <code>direction="row"</code>, then align and distribute with <code>align</code> and <code>justify</code>.</>}>
        <Example align="stretch" code={`<Stack direction="row" gap={4} align="center" justify="between">
  <div>Left</div>
  <div>Right</div>
</Stack>`}>
          <Stack direction="row" gap={4} align="center" justify="between"><div class="stk__box">Left</div><div class="stk__box">Right</div></Stack>
        </Example>
      </Section>

      <Section title="Wrap" description={<>Add <code>wrap</code> to let a row flow onto new lines.</>}>
        <Example code={`<Stack direction="row" wrap gap={2} style={{ "max-width": "360px" }}>
  <For each={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}>{(n) => <div>Item {n}</div>}</For>
</Stack>`}>
          <Stack direction="row" wrap gap={2} style={{ "max-width": "360px" }}><For each={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}>{(n) => <div class="stk__box">Item {n}</div>}</For></Stack>
        </Example>
      </Section>

      <Section title="Narrow hosts" description="Children give up width and break long words inside, so a row or a column in a 160px host stays inside it instead of pushing the page sideways.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Stack direction="row" gap={2}>
    <div>Supercalifragilisticexpialidocious</div>
    <div>Second</div>
  </Stack>
  <Stack gap={2}>
    <div>Supercalifragilisticexpialidocious</div>
    <div>Second</div>
  </Stack>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Stack direction="row" gap={2}><div class="stk__box">Supercalifragilisticexpialidocious</div><div class="stk__box">Second</div></Stack>
            <Stack gap={2}><div class="stk__box">Supercalifragilisticexpialidocious</div><div class="stk__box">Second</div></Stack>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it instead of ad-hoc flex and margin rules."]}
          dont={["Nest deeply when a grid expresses the layout better."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>A plain div with no role, so it adds nothing for screen readers. There is no reverse direction: children are laid out in DOM order, so reading order matches what is shown.</li>
          <li>Avoid reordering content with CSS in ways that diverge from the DOM.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
