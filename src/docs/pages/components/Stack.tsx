import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Stack } from "../../../components/Stack";
import "./Stack.css";

const props: PropRow[] = [
  ["direction", "\"row\" | \"column\"", "\"column\"", "Main axis."],
  ["gap", "1 | 2 | 3 | 4 | 5 | 6", "3", "Spacing using the --ds-space-* scale."],
  ["align", "\"start\" | \"center\" | \"end\" | \"stretch\"", "\"stretch\"", "Cross-axis alignment."],
  ["justify", "\"start\" | \"center\" | \"end\" | \"between\"", "\"start\"", "Main-axis distribution."],
  ["wrap", "boolean", "false", "Allow children to wrap."],
  ["class", "string", "-", "Extra class names."],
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
        <Code code={`import { Stack } from "@mihai-ufy/design-system";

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
  <For each={items}>{(n) => <div>Item {n}</div>}</For>
</Stack>`}>
          <Stack direction="row" wrap gap={2} style={{ "max-width": "360px" }}><For each={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}>{(n) => <div class="stk__box">Item {n}</div>}</For></Stack>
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
          <li>Purely presentational; visual order matches DOM order, so reading order is preserved.</li>
          <li>Avoid reordering content with CSS in ways that diverge from the DOM.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
