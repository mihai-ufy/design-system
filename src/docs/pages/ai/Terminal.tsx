import { createSignal, For, onCleanup } from "solid-js";
import { PageShell } from "../../PageShell";
import { Terminal } from "../../../components/ai/Terminal";
import { Button } from "../../../components/Button";
import "./Terminal.css";

const props = [
  ["output", "string", "-", "Raw output text. ANSI SGR colour, bold and dim codes are rendered."],
  ["streaming", "boolean", "false", "Shows the Running badge and a blinking cursor."],
  ["title", "JSX.Element", "\"Terminal\"", "Header label."],
  ["command", "string", "-", "Command shown next to the title."],
  ["onClear", "() => void", "-", "Shows a Clear button that calls this handler."],
  ["maxHeight", "number", "320", "Max height of the scroll area in px."],
  ["class", "string", "-", "Extra class names."],
];

const E = "\u001b[";
const lines = [
  `${E}2m$ npm run build${E}0m\n`,
  `${E}1mvite v6.0.1${E}0m ${E}32mbuilding for production...${E}0m\n`,
  `transforming (214) src/components/Button.tsx\n`,
  `${E}32m✓${E}0m 482 modules transformed.\n`,
  `${E}33mwarn${E}0m chunk "docs" is larger than 500 kB after minification\n`,
  `dist/index.html          ${E}2m0.46 kB${E}0m\n`,
  `dist/assets/index.css    ${E}2m41.20 kB${E}0m\n`,
  `dist/assets/index.js     ${E}2m318.77 kB${E}0m\n`,
  `${E}31merror${E}0m  lint: 1 unused variable in src/App.tsx:12\n`,
  `${E}32m✓ built in 3.41s${E}0m\n`,
];

export default function TerminalPage() {
  const [output, setOutput] = createSignal("");
  const [running, setRunning] = createSignal(false);
  let timer: ReturnType<typeof setInterval> | undefined;

  const stop = () => { clearInterval(timer); setRunning(false); };
  const run = () => {
    stop();
    setOutput("");
    setRunning(true);
    let i = 0;
    timer = setInterval(() => {
      if (i >= lines.length) return stop();
      setOutput((o) => o + lines[i++]);
    }, 350);
  };
  onCleanup(() => clearInterval(timer));

  return (
    <PageShell title="Terminal" section="AI Elements">
      <div class="trm">
        <p>Terminal shows a command the agent ran with streaming output. It renders ANSI colours, follows new output, and lets the reader copy or clear it.</p>
        <h2>Live example</h2>
        <div class="trm__row">
          <Button size="sm" onClick={run} disabled={running()}>Run build</Button>
          <Button size="sm" variant="secondary" onClick={stop} disabled={!running()}>Stop</Button>
        </div>
        <Terminal title="Shell" command="npm run build" output={output()} streaming={running()} onClear={() => setOutput("")} maxHeight={240} />

        <h2>Static</h2>
        <Terminal title="Output" output={lines.join("")} />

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
          <li>Do append chunks to <code>output</code> as they arrive and set <code>streaming</code> until the command exits.</li>
          <li>Do pass <code>onClear</code> only when clearing is meaningful for the user.</li>
          <li>Don't use it as an interactive shell; it is display only.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The output area is a focusable <code>role="log"</code> region; scroll with arrow keys, Home and End.</li>
          <li>Auto-scroll pauses when the reader scrolls up; "Jump to latest" resumes it.</li>
          <li>The log is not announced live to avoid flooding screen readers; the Running badge shows status.</li>
          <li>Colour is never the only signal: keep words like "error" or "warn" in the text.</li>
        </ul>
      </div>
    </PageShell>
  );
}
