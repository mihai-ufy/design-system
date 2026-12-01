import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Badge, type BadgeProps } from "../../../components/Badge";
import "./Badge.css";

const tones: NonNullable<BadgeProps["tone"]>[] = ["neutral", "info", "success", "danger", "solid", "outline"];
const sizes: NonNullable<BadgeProps["size"]>[] = ["sm", "md", "lg"];

const props = [
  ["tone", '"neutral" | "info" | "success" | "danger" | "solid" | "outline"', '"neutral"', "Color treatment"],
  ["size", '"sm" | "md" | "lg"', '"md"', "Badge size"],
  ["mono", "boolean", "false", "Use the monospace font, good for versions and counts"],
  ["class", "string", "-", "Extra class names"],
  ["children", "JSX.Element", "-", "Badge label"],
];

export default function BadgePage() {
  return (
    <PageShell title="Badge" section="Components">
      <div class="bdg">
        <p>Badges are small labels that convey status, category or a count next to other content.</p>

        <h2>Tones</h2>
        <div class="bdg__row"><For each={tones}>{(t) => <Badge tone={t}>{t}</Badge>}</For></div>

        <h2>Sizes</h2>
        <div class="bdg__row"><For each={sizes}>{(s) => <Badge size={s}>{s}</Badge>}</For></div>

        <h2>Monospace</h2>
        <div class="bdg__row">
          <Badge mono>v2.4.0</Badge><Badge mono tone="info">128</Badge><Badge mono tone="outline">main</Badge>
        </div>

        <h2>In context</h2>
        <div class="bdg__row">
          <span>Deployment</span><Badge tone="success">Ready</Badge>
          <span>Build</span><Badge tone="danger">Failed</Badge>
        </div>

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
        <div class="bdg__dd">
          <div><strong>Do</strong><ul>
            <li>Keep labels to one or two words.</li>
            <li>Pair color with a clear text label.</li>
            <li>Use tones consistently for the same meaning.</li>
          </ul></div>
          <div><strong>Don't</strong><ul>
            <li>Use badges as buttons or links.</li>
            <li>Put sentences in a badge.</li>
            <li>Rely on color alone to convey status.</li>
          </ul></div>
        </div>

        <h2>Accessibility</h2>
        <p>Badges are plain inline text and are not focusable. Status must be readable from the text, not only the color. For a count that changes dynamically, pass <code>role="status"</code> or <code>aria-live="polite"</code>, which are forwarded to the element. If the text is ambiguous out of context (such as "3"), add an <code>aria-label</code>.</p>
      </div>
    </PageShell>
  );
}
