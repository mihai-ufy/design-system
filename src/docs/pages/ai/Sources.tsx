import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Sources, SourcesTrigger, SourcesContent, Source } from "../../../components/ai/Sources";
import { Button } from "../../../components/Button";

const mock = [
  { href: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API", title: "Fetch API - MDN Web Docs" },
  { href: "https://docs.solidjs.com/", title: "SolidJS Documentation" },
  { href: "https://kobalte.dev/docs/core/overview/introduction", title: "Kobalte - Introduction" },
];

const rows = [
  ["Sources", "open, defaultOpen, onOpenChange, class", "Collapsible root wrapping the trigger and content."],
  ["SourcesTrigger", "count: number, children?", "Toggle button. Defaults to \"Used N sources\"."],
  ["SourcesContent", "children", "Animated list container."],
  ["Source", "href: string, title?: string, children?", "Link row opening in a new tab; children replace the default icon and title."],
  ["SourcesList", "sources: {href, title}[], defaultOpen?", "Shortcut that renders everything from data."],
];

export default function SourcesPage() {
  const [open, setOpen] = createSignal(false);
  return (
    <PageShell title="Sources" section="AI Elements">
      <div>
        <p>Sources shows the links an agent used for a reply, collapsed behind a short summary until the reader wants them.</p>
        <h2>Example</h2>
        <Sources defaultOpen>
          <SourcesTrigger count={mock.length} />
          <SourcesContent>
            <For each={mock}>{(s) => <Source href={s.href} title={s.title} />}</For>
          </SourcesContent>
        </Sources>

        <h2>Controlled</h2>
        <p style="display:flex;gap:var(--ds-space-3);align-items:center">
          <Button onClick={() => setOpen(!open())}>{open() ? "Collapse" : "Expand"}</Button>
          <span>State: {open() ? "open" : "closed"}</span>
        </p>
        <Sources open={open()} onOpenChange={setOpen}>
          <SourcesTrigger count={2} />
          <SourcesContent>
            <Source href={mock[0].href} title={mock[0].title} />
            <Source href={mock[1].href} title={mock[1].title} />
          </SourcesContent>
        </Sources>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Part</th><th>Props</th><th>Description</th></tr></thead>
          <tbody>
            <For each={rows}>{(r) => (
              <tr><td><code>{r[0]}</code></td><td><code>{r[1]}</code></td><td>{r[2]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do place it under the assistant message that cites the links.</li>
          <li>Do use meaningful page titles rather than raw URLs.</li>
          <li>Don't use it for inline citations; use InlineCitation instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The trigger is a button with <code>aria-expanded</code>, toggled by Enter or Space.</li>
          <li>Links are real anchors in a list and open in a new tab with <code>rel="noreferrer noopener"</code>.</li>
          <li>Focus rings use the design system focus token.</li>
        </ul>
      </div>
    </PageShell>
  );
}
