import { createSignal, For, onCleanup } from "solid-js";
import { PageShell } from "../../PageShell";
import {
  Trace, TraceLine, TraceIcon, TraceTitle, TraceDescription,
  TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent, TraceLink,
} from "../../../components/ai/Trace";
import { Popover } from "../../../components/Popover";
import { Button } from "../../../components/Button";
import "./Trace.css";

const props = [
  ["Trace: class", "string", "-", "The list. Also styles any trigger or link wrapping a TraceLine."],
  ["TraceLine: status", '"running" | "error" | "pending"', "-", "No status means done. Running shimmers the title."],
  ["TraceIcon", "children", "-", "Decorative, hidden from assistive tech. Before the title it names the action; after it, it is an indicator."],
  ["TraceTitle", "children", "-", "One line; truncates."],
  ["TraceDescription", "children", "-", "Secondary text such as a count or duration. Does not truncate."],
  ["TraceLink: href / target", "string", "-", 'Anchor wrapping a TraceLine. target="_blank" adds an arrow and "(opens in a new tab)" for screen readers.'],
  ["TraceCollapsible: open / defaultOpen", "boolean", "defaultOpen = false", "Controlled or initial expanded state."],
  ["TraceCollapsible: onOpenChange", "(open: boolean) => void", "-", "Called when the user toggles the row."],
  ["TraceCollapsibleTrigger", "children", "-", "Toggle button wrapping a TraceLine; adds a chevron."],
  ["TraceCollapsibleContent: keepMounted", "boolean", "false", "Keep detail mounted while closed to preserve nested state."],
];

const Svg = (p: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d={p.d} /></svg>
);
const SearchIcon = () => <Svg d="M7 12A5 5 0 107 2a5 5 0 000 10zM14 14l-3.5-3.5" />;
const TerminalIcon = () => <Svg d="M2.5 4.5l4 3.5-4 3.5M8 12h5.5" />;
const FileIcon = () => <Svg d="M4 1.75h5l3 3v9.5H4z M9 1.75v3h3" />;
const CheckIcon = () => <Svg d="M3.5 8.5l3 3 6-7" />;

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
    <div class="trc__stack">
      <div class="trc__row"><Button size="sm" onClick={start}>{running() ? "Restart" : "Run command"}</Button></div>
      <Trace>
        <TraceCollapsible open={open() ?? running()} onOpenChange={setOpen}>
          <TraceCollapsibleTrigger>
            <TraceLine status={running() ? "running" : undefined}>
              <TraceIcon><TerminalIcon /></TraceIcon>
              <TraceTitle>{running() ? "Running pnpm test" : "Ran pnpm test"}</TraceTitle>
              <TraceDescription>{running() ? "" : "3.5s"}</TraceDescription>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <span class="trc__out">{running() ? "Running 42 tests..." : "42 passed"}</span>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    </div>
  );
}

export default function TracePage() {
  return (
    <PageShell title="Trace" section="AI Elements">
      <div class="trc">
        <p>Trace is a list of rows for the steps an agent takes, such as tool calls, subagent runs or file edits. Each row has an icon, a title, and an optional description and status. Rows can expand, link out, or open a dialog or popover.</p>

        <h2>Single steps</h2>
        <div class="trc__stack">
          <Trace>
            <TraceLine><TraceIcon><SearchIcon /></TraceIcon><TraceTitle>Searched for minimumReleaseAge</TraceTitle><TraceDescription>12 results</TraceDescription></TraceLine>
            <TraceLine><TraceIcon><FileIcon /></TraceIcon><TraceTitle>Edited src/config.ts</TraceTitle><TraceIcon><CheckIcon /></TraceIcon></TraceLine>
          </Trace>
        </div>

        <h2>Expandable</h2>
        <div class="trc__stack">
          <Trace>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine><TraceIcon><TerminalIcon /></TraceIcon><TraceTitle>Ran node --version</TraceTitle></TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent><span class="trc__out">v24.18.0</span></TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </div>

        <h2>Nested</h2>
        <div class="trc__stack">
          <Trace>
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine><TraceIcon><SearchIcon /></TraceIcon><TraceTitle>Explored the codebase</TraceTitle><TraceDescription>3 steps</TraceDescription></TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <TraceLine><TraceIcon><SearchIcon /></TraceIcon><TraceTitle>Searched for session refresh</TraceTitle></TraceLine>
                <TraceCollapsible>
                  <TraceCollapsibleTrigger>
                    <TraceLine><TraceIcon><FileIcon /></TraceIcon><TraceTitle>Read auth/session.ts</TraceTitle></TraceLine>
                  </TraceCollapsibleTrigger>
                  <TraceCollapsibleContent><span class="trc__out">212 lines</span></TraceCollapsibleContent>
                </TraceCollapsible>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </div>

        <h2>Links</h2>
        <div class="trc__stack">
          <Trace>
            <TraceLink href="#/ai/trace"><TraceLine><TraceIcon><FileIcon /></TraceIcon><TraceTitle>Opened the changelog</TraceTitle></TraceLine></TraceLink>
            <TraceLink href="https://ui.shadcn.com/docs/components/base/trace" target="_blank"><TraceLine><TraceIcon><SearchIcon /></TraceIcon><TraceTitle>Read the shadcn Trace docs</TraceTitle></TraceLine></TraceLink>
          </Trace>
        </div>

        <h2>Sources</h2>
        <div class="trc__stack">
          <Trace>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine><TraceIcon><SearchIcon /></TraceIcon><TraceTitle>Searched the web</TraceTitle><TraceDescription>3 sources</TraceDescription></TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <TraceLink href="https://nodejs.org" target="_blank"><TraceLine><TraceTitle>Node.js releases</TraceTitle></TraceLine></TraceLink>
                <TraceLink href="https://kobalte.dev" target="_blank"><TraceLine><TraceTitle>Kobalte collapsible</TraceTitle></TraceLine></TraceLink>
                <TraceLink href="https://www.w3.org/WAI/ARIA/apg/" target="_blank"><TraceLine><TraceTitle>ARIA practices guide</TraceTitle></TraceLine></TraceLink>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </div>

        <h2>Popover</h2>
        <div class="trc__stack">
          <Trace>
            <Popover triggerClass="ds-trace__trigger" title="Edited src/config.ts" trigger={
              <TraceLine><TraceIcon><FileIcon /></TraceIcon><TraceTitle>Edited src/config.ts</TraceTitle><TraceDescription>+4 -1</TraceDescription></TraceLine>
            }>
              <span class="trc__out">- minimumReleaseAge: 0{"\n"}+ minimumReleaseAge: 1440</span>
            </Popover>
          </Trace>
        </div>

        <h2>Statuses</h2>
        <div class="trc__stack">
          <Trace>
            <TraceLine><TraceIcon><TerminalIcon /></TraceIcon><TraceTitle>Ran pnpm install</TraceTitle></TraceLine>
            <TraceLine status="running"><TraceIcon><TerminalIcon /></TraceIcon><TraceTitle>Running pnpm build</TraceTitle></TraceLine>
            <TraceLine status="error"><TraceIcon><TerminalIcon /></TraceIcon><TraceTitle>Failed to run pnpm lint</TraceTitle></TraceLine>
            <TraceLine status="pending"><TraceIcon><TerminalIcon /></TraceIcon><TraceTitle>Waiting to run pnpm deploy</TraceTitle></TraceLine>
          </Trace>
        </div>

        <h2>Live example</h2>
        <Live />

        <h2>Props</h2>
        <table>
          <thead><tr><th>Part / prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Accessibility</h2>
        <ul class="trc__ul">
          <li>A standalone <code>TraceLine</code> is a span and is read as text.</li>
          <li>Inside <code>TraceCollapsibleTrigger</code> it becomes a button with <code>aria-expanded</code>.</li>
          <li>Icons are hidden from assistive tech, so write titles as full sentences, and state status in the title (e.g. "Failed to run pnpm build").</li>
          <li>Running rows set <code>aria-busy</code>; status is never conveyed by color alone.</li>
          <li>External links announce "(opens in a new tab)".</li>
          <li>The shimmer stops under reduced motion.</li>
        </ul>
      </div>
    </PageShell>
  );
}
