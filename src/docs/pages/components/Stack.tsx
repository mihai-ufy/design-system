import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Stack } from "../../../components/Stack";
import "./Stack.css";

const props = [
  ["direction", "\"row\" | \"column\"", "\"column\"", "Main axis."],
  ["gap", "1 | 2 | 3 | 4 | 5 | 6", "3", "Spacing using the --ds-space-* scale."],
  ["align", "\"start\" | \"center\" | \"end\" | \"stretch\"", "\"stretch\"", "Cross-axis alignment."],
  ["justify", "\"start\" | \"center\" | \"end\" | \"between\"", "\"start\"", "Main-axis distribution."],
  ["wrap", "boolean", "false", "Allow children to wrap."],
  ["class", "string", "-", "Extra class names."],
];

export default function StackPage() {
  return (
    <PageShell title="Stack" section="Components">
      <div class="stk">
        <p>Stack lays out children in a row or column with consistent spacing.</p>
        <h2>Column</h2>
        <Stack gap={2}><div class="stk__box">One</div><div class="stk__box">Two</div><div class="stk__box">Three</div></Stack>

        <h2>Row</h2>
        <Stack direction="row" gap={4} align="center" justify="between"><div class="stk__box">Left</div><div class="stk__box">Right</div></Stack>

        <h2>Wrap</h2>
        <Stack direction="row" wrap gap={2}><For each={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}>{(n) => <div class="stk__box">Item {n}</div>}</For></Stack>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use it instead of ad-hoc flex and margin rules.</li>
          <li>Don't nest deeply when a grid expresses the layout better.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Purely presentational; visual order matches DOM order, so reading order is preserved.</li>
          <li>Avoid reordering content with CSS in ways that diverge from the DOM.</li>
        </ul>
      </div>
    </PageShell>
  );
}
