import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { AspectRatio } from "../../../components/AspectRatio";
import "./AspectRatio.css";

const props = [
  ["ratio", "number", "1", "Width divided by height, e.g. 16 / 9."],
  ["class", "string", "-", "Extra class names."],
  ["style", "JSX.CSSProperties", "-", "Extra inline styles (object form)."],
];

const Box = (p: { label: string }) => <div class="asr__box">{p.label}</div>;

export default function AspectRatioPage() {
  return (
    <PageShell title="Aspect ratio" section="Components">
      <div class="asr">
        <p>AspectRatio displays its content within a desired width-to-height ratio. It fills the width of its container and sets its height from the ratio.</p>

        <h2>Examples</h2>
        <div class="asr__row">
          <div style={{ width: "220px" }}><AspectRatio ratio={16 / 9}><Box label="16 / 9" /></AspectRatio></div>
          <div style={{ width: "220px" }}><AspectRatio ratio={4 / 3}><Box label="4 / 3" /></AspectRatio></div>
          <div style={{ width: "220px" }}><AspectRatio><Box label="1 (default)" /></AspectRatio></div>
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
        <ul>
          <li>Do use it for images, video and embeds so layout does not shift while they load.</li>
          <li>Do pass a number such as <code>16 / 9</code>.</li>
          <li>Direct <code>img</code>, <code>video</code>, <code>iframe</code>, <code>canvas</code> and <code>svg</code> children fill the box and are cropped to cover.</li>
          <li>Don't use it for text content that may overflow; it is clipped.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders a plain <code>div</code> with no role; it is purely presentational.</li>
          <li>Give images inside meaningful <code>alt</code> text and iframes a <code>title</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
