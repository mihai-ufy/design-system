import { createSignal, onCleanup } from "solid-js";
import { Icon } from "../../../../packages/icons/src/icons";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import {
  Trace, TraceLine, TraceIcon, TraceTitle, TraceDescription,
  TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent, TraceLink,
} from "../../../../packages/core/src/components/ai/Trace";
import { Popover } from "../../../../packages/core/src/components/Popover";
import { Button } from "../../../../packages/core/src/components/Button";
import "./Trace.css";

const props: PropRow[] = [
  ["Trace: class / …", "string / div attributes", "-", "The list; other attributes go on the <div>. Also styles any trigger or link wrapping a TraceLine."],
  ["TraceLine: status", '"running" | "error" | "pending"', "-", "No (or unknown) status means done. Running sets aria-busy and shimmers the title; error turns the row red and pending dims it."],
  ["TraceLine: class / …", "string / span attributes", "-", "Extra class names; other attributes go on the <span>."],
  ["TraceIcon", "children", "-", "Decorative, hidden from assistive tech. Before the title it names the action; after it, it is an indicator."],
  ["TraceTitle", "children", "-", "One line; truncates."],
  ["TraceDescription", "children", "-", "Secondary text such as a count or duration. Does not truncate."],
  ["TraceLink: href / target / …", "string / a attributes", "-", 'Anchor wrapping a TraceLine. target="_blank" sets rel="noopener noreferrer" (replacing any rel) and adds an arrow and "(opens in a new tab)" for screen readers.'],
  ["TraceCollapsible: open / defaultOpen", "boolean", "false", "Controlled or initial expanded state."],
  ["TraceCollapsible: onOpenChange", "(open: boolean) => void", "-", "Called when the user toggles the row."],
  ["TraceCollapsibleTrigger", "children", "-", "Toggle button wrapping a TraceLine; adds a chevron."],
  ["TraceCollapsibleContent: keepMounted", "boolean", "false", "Keep detail mounted (hidden) while closed to preserve nested state; it then opens without animation."],
  ["class", "string", "-", "Every part takes extra class names."],
];

function Live() {
  const [running, setRunning] = createSignal(false);
  const [open, setOpen] = createSignal<boolean>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => timer && clearTimeout(timer));
  const start = () => {
    if (timer) clearTimeout(timer);
    setOpen(undefined); setRunning(true);
    timer = setTimeout(() => setRunning(false), 3500);
  };
  return (
    <>
      <div class="trc__row"><Button size="sm" variant="secondary" onClick={start}>{running() ? "Restart" : "Run command"}</Button></div>
      <Trace>
        <TraceCollapsible open={open() ?? running()} onOpenChange={setOpen}>
          <TraceCollapsibleTrigger>
            <TraceLine status={running() ? "running" : undefined}>
              <TraceIcon><Icon name="terminal" size="xs" /></TraceIcon>
              <TraceTitle>{running() ? "Running pnpm test" : "Ran pnpm test"}</TraceTitle>
              <TraceDescription>{running() ? "" : "3.5s"}</TraceDescription>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <span class="trc__out">{running() ? "Running 42 tests..." : "42 passed"}</span>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    </>
  );
}

export default function TracePage() {
  return (
    <PageShell
      title="Trace"
      section="AI Elements"
      description="A list of rows for the steps an agent takes, such as tool calls, subagent runs or file edits, each with an icon, a title and an optional description and status."
    >
      <Example
        align="stretch"
        class="trc__demo"
        code={`<Trace>
  <TraceLine>
    <TraceIcon><Icon name="search" size="xs" /></TraceIcon>
    <TraceTitle>Searched for minimumReleaseAge</TraceTitle>
    <TraceDescription>12 results</TraceDescription>
  </TraceLine>
  <TraceLine>
    <TraceIcon><Icon name="file" size="xs" /></TraceIcon>
    <TraceTitle>Edited src/config.ts</TraceTitle>
    <TraceIcon><Icon name="check" size="xs" /></TraceIcon>
  </TraceLine>
</Trace>`}
      >
        <Trace>
          <TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Searched for minimumReleaseAge</TraceTitle><TraceDescription>12 results</TraceDescription></TraceLine>
          <TraceLine><TraceIcon><Icon name="file" size="xs" /></TraceIcon><TraceTitle>Edited src/config.ts</TraceTitle><TraceIcon><Icon name="check" size="xs" /></TraceIcon></TraceLine>
        </Trace>
      </Example>

      <Section title="Usage">
        <Code code={`import { Trace, TraceLine, TraceIcon, TraceTitle } from "@neaguio/design-system";
import { Icon } from "@neaguio/design-system-icons";

<Trace>
  <TraceLine><TraceIcon><Icon name="terminal" size="xs" /></TraceIcon><TraceTitle>Ran pnpm install</TraceTitle></TraceLine>
</Trace>`} />
      </Section>

      <Section title="Expandable" description={<>Wrap a line in <code>TraceCollapsibleTrigger</code> to reveal details.</>}>
        <Example align="stretch" class="trc__demo" code={`<Trace>
  <TraceCollapsible>
    <TraceCollapsibleTrigger>
      <TraceLine><TraceIcon><Icon name="terminal" size="xs" /></TraceIcon><TraceTitle>Ran node --version</TraceTitle></TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent>v24.18.0</TraceCollapsibleContent>
  </TraceCollapsible>
</Trace>`}>
          <Trace>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine><TraceIcon><Icon name="terminal" size="xs" /></TraceIcon><TraceTitle>Ran node --version</TraceTitle></TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent><span class="trc__out">v24.18.0</span></TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </Example>
      </Section>

      <Section title="Nested" description={<>Collapsibles can contain lines and further collapsibles; <code>keepMounted</code> preserves nested state.</>}>
        <Example align="stretch" class="trc__demo" code={`<Trace>
  <TraceCollapsible defaultOpen>
    <TraceCollapsibleTrigger>
      <TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Explored the codebase</TraceTitle><TraceDescription>3 steps</TraceDescription></TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent keepMounted>
      <TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Searched for session refresh</TraceTitle></TraceLine>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>…</TraceCollapsibleTrigger>
        <TraceCollapsibleContent>212 lines</TraceCollapsibleContent>
      </TraceCollapsible>
    </TraceCollapsibleContent>
  </TraceCollapsible>
</Trace>`}>
          <Trace>
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Explored the codebase</TraceTitle><TraceDescription>3 steps</TraceDescription></TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Searched for session refresh</TraceTitle></TraceLine>
                <TraceCollapsible>
                  <TraceCollapsibleTrigger>
                    <TraceLine><TraceIcon><Icon name="file" size="xs" /></TraceIcon><TraceTitle>Read auth/session.ts</TraceTitle></TraceLine>
                  </TraceCollapsibleTrigger>
                  <TraceCollapsibleContent><span class="trc__out">212 lines</span></TraceCollapsibleContent>
                </TraceCollapsible>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </Example>
      </Section>

      <Section title="Links" description={<><code>TraceLink</code> wraps a line in an anchor; external links get an arrow.</>}>
        <Example align="stretch" class="trc__demo" code={`<Trace>
  <TraceLink href="#/ai/trace"><TraceLine>…</TraceLine></TraceLink>
  <TraceLink href="https://ui.shadcn.com/docs/components/base/trace" target="_blank">
    <TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Read the shadcn Trace docs</TraceTitle></TraceLine>
  </TraceLink>
</Trace>`}>
          <Trace>
            <TraceLink href="#/ai/trace"><TraceLine><TraceIcon><Icon name="file" size="xs" /></TraceIcon><TraceTitle>Opened the changelog</TraceTitle></TraceLine></TraceLink>
            <TraceLink href="https://ui.shadcn.com/docs/components/base/trace" target="_blank"><TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Read the shadcn Trace docs</TraceTitle></TraceLine></TraceLink>
          </Trace>
        </Example>
      </Section>

      <Section title="Sources" description="A collapsible whose content is a list of links.">
        <Example align="stretch" class="trc__demo" code={`<TraceCollapsible>
  <TraceCollapsibleTrigger>
    <TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Searched the web</TraceTitle><TraceDescription>3 sources</TraceDescription></TraceLine>
  </TraceCollapsibleTrigger>
  <TraceCollapsibleContent>
    <TraceLink href="https://nodejs.org" target="_blank"><TraceLine><TraceTitle>Node.js releases</TraceTitle></TraceLine></TraceLink>
    …
  </TraceCollapsibleContent>
</TraceCollapsible>`}>
          <Trace>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Searched the web</TraceTitle><TraceDescription>3 sources</TraceDescription></TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <TraceLink href="https://nodejs.org" target="_blank"><TraceLine><TraceTitle>Node.js releases</TraceTitle></TraceLine></TraceLink>
                <TraceLink href="https://kobalte.dev" target="_blank"><TraceLine><TraceTitle>Kobalte collapsible</TraceTitle></TraceLine></TraceLink>
                <TraceLink href="https://www.w3.org/WAI/ARIA/apg/" target="_blank"><TraceLine><TraceTitle>ARIA practices guide</TraceTitle></TraceLine></TraceLink>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </Example>
      </Section>

      <Section title="Popover" description={<>Open details in a Popover; give its trigger the <code>ds-trace__trigger</code> class.</>}>
        <Example align="stretch" minHeight={280} class="trc__demo" code={`<Trace>
  <Popover triggerClass="ds-trace__trigger" title="Edited src/config.ts" trigger={
    <TraceLine><TraceIcon><Icon name="file" size="xs" /></TraceIcon><TraceTitle>Edited src/config.ts</TraceTitle><TraceDescription>+4 -1</TraceDescription></TraceLine>
  }>
    - minimumReleaseAge: 0
    + minimumReleaseAge: 1440
  </Popover>
</Trace>`}>
          <Trace>
            <Popover triggerClass="ds-trace__trigger" title="Edited src/config.ts" trigger={
              <TraceLine><TraceIcon><Icon name="file" size="xs" /></TraceIcon><TraceTitle>Edited src/config.ts</TraceTitle><TraceDescription>+4 -1</TraceDescription></TraceLine>
            }>
              <span class="trc__out">- minimumReleaseAge: 0{"\n"}+ minimumReleaseAge: 1440</span>
            </Popover>
          </Trace>
        </Example>
      </Section>

      <Section title="Statuses" description="No status means done; running, error and pending change the row's look.">
        <Example align="stretch" class="trc__demo" code={`<TraceLine>…Ran pnpm install</TraceLine>
<TraceLine status="running">…Running pnpm build</TraceLine>
<TraceLine status="error">…Failed to run pnpm lint</TraceLine>
<TraceLine status="pending">…Waiting to run pnpm deploy</TraceLine>`}>
          <Trace>
            <TraceLine><TraceIcon><Icon name="terminal" size="xs" /></TraceIcon><TraceTitle>Ran pnpm install</TraceTitle></TraceLine>
            <TraceLine status="running"><TraceIcon><Icon name="terminal" size="xs" /></TraceIcon><TraceTitle>Running pnpm build</TraceTitle></TraceLine>
            <TraceLine status="error"><TraceIcon><Icon name="terminal" size="xs" /></TraceIcon><TraceTitle>Failed to run pnpm lint</TraceTitle></TraceLine>
            <TraceLine status="pending"><TraceIcon><Icon name="terminal" size="xs" /></TraceIcon><TraceTitle>Waiting to run pnpm deploy</TraceTitle></TraceLine>
          </Trace>
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a 160px host the description drops to its own line and breaks a word longer than the host instead of pushing the row past it, and triggers and links keep a 24px hit area.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Trace>
    <TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Searched for session refresh</TraceTitle><TraceDescription>Supercalifragilisticexpialidocious</TraceDescription></TraceLine>
    <TraceCollapsible>
      <TraceCollapsibleTrigger><TraceLine><TraceIcon><Icon name="file" size="xs" /></TraceIcon><TraceTitle>Read auth/session.ts</TraceTitle></TraceLine></TraceCollapsibleTrigger>
      <TraceCollapsibleContent>212 lines</TraceCollapsibleContent>
    </TraceCollapsible>
  </Trace>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Trace>
              <TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Searched for session refresh</TraceTitle><TraceDescription>Supercalifragilisticexpialidocious</TraceDescription></TraceLine>
              <TraceCollapsible>
                <TraceCollapsibleTrigger><TraceLine><TraceIcon><Icon name="file" size="xs" /></TraceIcon><TraceTitle>Read auth/session.ts</TraceTitle></TraceLine></TraceCollapsibleTrigger>
                <TraceCollapsibleContent>212 lines</TraceCollapsibleContent>
              </TraceCollapsible>
            </Trace>
          </div>
        </Example>
      </Section>

      <Section title="Live example" description="A row that opens while running and shows its result when done.">
        <Example layout="column" align="stretch" class="trc__demo" code={`<TraceCollapsible open={open() ?? running()} onOpenChange={setOpen}>
  <TraceCollapsibleTrigger>
    <TraceLine status={running() ? "running" : undefined}>
      <TraceIcon><Icon name="terminal" size="xs" /></TraceIcon>
      <TraceTitle>{running() ? "Running pnpm test" : "Ran pnpm test"}</TraceTitle>
      <TraceDescription>{running() ? "" : "3.5s"}</TraceDescription>
    </TraceLine>
  </TraceCollapsibleTrigger>
  <TraceCollapsibleContent>{running() ? "Running 42 tests..." : "42 passed"}</TraceCollapsibleContent>
</TraceCollapsible>`}>
          <Live />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            "Write titles as full sentences and state status in the title.",
            "Use TraceCollapsible for details that are only sometimes needed.",
          ]}
          dont={[
            "Rely on the icon or colour alone to convey status.",
            "Put long output in a row; link out or use a popover.",
          ]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>A standalone <code>TraceLine</code> is a span and is read as text.</li>
          <li>Inside <code>TraceCollapsibleTrigger</code> it is the label of a button with <code>aria-expanded</code>.</li>
          <li>Icons are hidden from assistive tech, so write titles as full sentences.</li>
          <li>Running rows set <code>aria-busy</code>; error and pending only change the row's look, so state status in the title (e.g. "Failed to run pnpm build").</li>
          <li>Links with <code>target="_blank"</code> announce "(opens in a new tab)".</li>
          <li>The shimmer and the expand animation stop under reduced motion.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
