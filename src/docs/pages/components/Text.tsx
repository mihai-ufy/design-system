import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Text } from "../../../components/Text";
import { Stack } from "../../../components/Stack";
import "./Text.css";

const props = [
  ["as", "\"p\" | \"span\" | \"div\" | \"h1\" | \"h2\" | \"h3\" | \"h4\" | \"label\" | \"strong\" | \"em\"", "\"p\"", "Rendered element."],
  ["size", "\"xs\" | \"sm\" | \"md\" | \"lg\" | \"xl\"", "\"md\"", "Font size token."],
  ["weight", "\"regular\" | \"medium\" | \"semibold\"", "\"regular\"", "Font weight."],
  ["color", "\"default\" | \"muted\" | \"primary\" | \"danger\" | \"success\"", "\"default\"", "Text color token."],
  ["truncate", "boolean", "false", "Single line with ellipsis."],
  ["mono", "boolean", "false", "Monospace font."],
  ["class", "string", "-", "Extra class names."],
];

export default function TextPage() {
  return (
    <PageShell title="Text" section="Components">
      <div class="txt">
        <p>Text applies typography tokens for size, weight and color to any text element.</p>
        <h2>Sizes</h2>
        <Stack gap={1}>
          <Text size="xs">Extra small</Text><Text size="sm">Small</Text><Text size="md">Medium</Text><Text size="lg">Large</Text><Text size="xl" weight="semibold" as="h3">Extra large</Text>
        </Stack>

        <h2>Colors</h2>
        <Stack direction="row" gap={4} wrap>
          <Text as="span">Default</Text><Text as="span" color="muted">Muted</Text><Text as="span" color="primary">Primary</Text><Text as="span" color="danger">Danger</Text><Text as="span" color="success">Success</Text>
        </Stack>

        <h2>Truncate and mono</h2>
        <div style={{ width: "220px" }}><Text truncate>This long sentence is cut off with an ellipsis.</Text></div>
        <Text mono size="sm">const x = 1;</Text>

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
          <li>Do pick the element for meaning (<code>as="h3"</code>) and size separately.</li>
          <li>Don't convey meaning by color alone.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Use heading elements for headings; size does not change semantics.</li>
          <li>Muted and colored variants should keep sufficient contrast with the background.</li>
          <li>Truncated text should expose its full value elsewhere, for example a <code>title</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
