import { createSignal, onCleanup } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Terminal } from "../../../../packages/core/src/components/ai/Terminal";
import { Button } from "../../../../packages/core/src/components/Button";
import "./Terminal.css";

const props: PropRow[] = [
  ["output", "string", "-", "Raw output text. ANSI SGR colour, bold and dim codes are rendered."],
  ["streaming", "boolean", "false", "Shows the Running badge and a blinking cursor."],
  ["title", "JSX.Element", "\"Terminal\"", "Header label."],
  ["command", "string", "-", "Command shown next to the title."],
  ["onClear", "() => void", "-", "Shows a Clear button that calls this handler."],
  ["maxHeight", "number | string", "320", "Max height of the scroll area: pixels, or any CSS length (\"50vh\", \"none\"). To fill a flex parent, pass \"none\" and stretch the Terminal (e.g. flex: 1 via class). A non-finite, non-positive or unrecognised value reads as 320."],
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
  // Start with a finished run so the demo is not empty; "Run build" streams it again.
  const [output, setOutput] = createSignal(lines.join(""));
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
    <PageShell
      title="Terminal"
      section="AI Elements"
      description="Shows a command the agent ran with streaming output. It renders ANSI colours, follows new output, and lets the reader copy or clear it."
    >
      <Example
        layout="column"
        align="stretch"
        class="trm__demo"
        code={`<Terminal
  title="Shell"
  command="npm run build"
  output={output()}
  streaming={running()}
  onClear={() => setOutput("")}
  maxHeight={240}
/>`}
      >
        <div class="trm__row">
          <Button size="sm" onClick={run} loading={running()}>Run build</Button>
          <Button size="sm" variant="secondary" onClick={stop} aria-disabled={running() ? undefined : "true"}>Stop</Button>
        </div>
        <Terminal title="Shell" command="npm run build" output={output()} streaming={running()} onClear={() => setOutput("")} maxHeight={240} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Terminal } from "@neaguio/design-system";

<Terminal command="npm test" output={log()} streaming={running()} />`} />
      </Section>

      <Section title="Static" description="Finished output with ANSI colours, bold and dim codes.">
        <Example align="stretch" class="trm__demo" code={`<Terminal title="Output" output={"\\u001b[32m✓ built in 3.41s\\u001b[0m\\n"} />`}>
          <Terminal title="Output" output={lines.join("")} />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="The header wraps instead of crushing the Running badge, and the command ellipsizes, so a Terminal fits a 160px host.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Terminal title="Shell" command="npm run build -- --watch" output={lines.join("")} streaming onClear={() => setOutput("")} maxHeight={160} />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Terminal title="Shell" command="npm run build -- --watch" output={lines.join("")} streaming onClear={() => setOutput("")} maxHeight={160} />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            <>Append chunks to <code>output</code> as they arrive and set <code>streaming</code> until the command exits.</>,
            <>Pass <code>onClear</code> only when clearing is meaningful for the user.</>,
          ]}
          dont={["Use it as an interactive shell; it is display only."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The output area is a focusable <code>role="log"</code> region; scroll with arrow keys, Home and End.</li>
          <li>Auto-scroll pauses when the reader scrolls up; "Jump to latest" resumes it.</li>
          <li>The log is not announced live to avoid flooding screen readers; the Running badge shows status.</li>
          <li>Colour is never the only signal: keep words like "error" or "warn" in the text.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
