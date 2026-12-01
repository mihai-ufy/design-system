import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { DirectionProvider, useDirection } from "../../../components/Direction";
import "./Direction.css";

const props = [
  ["direction", '"ltr" | "rtl"', "inherited, else \"ltr\"", "Text direction for the subtree."],
  ["class", "string", "-", "Extra class names on the wrapper."],
  ["children", "JSX.Element", "-", "Content rendered inside the wrapper."],
];

function Current() {
  const d = useDirection();
  return <span>Current direction: <code>{d()}</code></span>;
}

export default function DirectionPage() {
  return (
    <PageShell title="Direction" section="Components">
      <div class="dir">
        <p>DirectionProvider sets the text direction for a subtree and exposes it through <code>useDirection()</code>.</p>

        <h2>Left to right</h2>
        <DirectionProvider direction="ltr">
          <div class="dir__box"><Current /><span>Hello, world.</span></div>
        </DirectionProvider>

        <h2>Right to left</h2>
        <DirectionProvider direction="rtl">
          <div class="dir__box"><Current /><span>مرحبا بالعالم</span></div>
        </DirectionProvider>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>
        <p><code>useDirection()</code> returns an accessor: <code>const dir = useDirection(); dir()</code>.</p>

        <h2>Usage</h2>
        <ul>
          <li>Do wrap the app or a localized region once and read the value with the hook.</li>
          <li>Do use logical CSS properties (<code>margin-inline-start</code>) so layouts flip automatically.</li>
          <li>Don't nest providers needlessly; children inherit the parent direction.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders a native <code>dir</code> attribute so browsers and assistive tech apply bidi handling.</li>
          <li>The wrapper uses <code>display: contents</code> and adds no landmark or role.</li>
          <li>Set the <code>lang</code> attribute alongside direction for correct pronunciation.</li>
        </ul>
      </div>
    </PageShell>
  );
}
