import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, DocTable, Example, Section } from "../../kit";
import { Sources, SourcesTrigger, SourcesContent, Source } from "../../../components/ai/Sources";
import { Button } from "../../../components/Button";
import "./Sources.css";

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
    <PageShell
      title="Sources"
      section="AI Elements"
      description="Shows the links an agent used for a reply, collapsed behind a short summary until the reader wants them."
    >
      <Example
        align="stretch"
        minHeight={260}
        class="src__demo"
        code={`<Sources defaultOpen>
  <SourcesTrigger count={3} />
  <SourcesContent>
    <For each={sources}>{(s) => <Source href={s.href} title={s.title} />}</For>
  </SourcesContent>
</Sources>`}
      >
        <Sources defaultOpen>
          <SourcesTrigger count={mock.length} />
          <SourcesContent>
            <For each={mock}>{(s) => <Source href={s.href} title={s.title} />}</For>
          </SourcesContent>
        </Sources>
      </Example>

      <Section title="Usage">
        <Code code={`import { SourcesList } from "design-system";

<SourcesList sources={[{ href: "https://docs.solidjs.com/", title: "SolidJS Documentation" }]} />`} />
      </Section>

      <Section title="Controlled" description="Drive the open state with open and onOpenChange.">
        <Example
          layout="column"
          align="stretch"
          minHeight={260}
          class="src__demo"
          code={`const [open, setOpen] = createSignal(false);

<Button onClick={() => setOpen(!open())}>{open() ? "Collapse" : "Expand"}</Button>
<Sources open={open()} onOpenChange={setOpen}>
  <SourcesTrigger count={2} />
  <SourcesContent>
    <Source href="…" title="…" />
    <Source href="…" title="…" />
  </SourcesContent>
</Sources>`}
        >
          <div class="src__bar">
            <Button onClick={() => setOpen(!open())}>{open() ? "Collapse" : "Expand"}</Button>
            <span>State: {open() ? "open" : "closed"}</span>
          </div>
          <Sources open={open()} onOpenChange={setOpen}>
            <SourcesTrigger count={2} />
            <SourcesContent>
              <Source href={mock[0].href} title={mock[0].title} />
              <Source href={mock[1].href} title={mock[1].title} />
            </SourcesContent>
          </Sources>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            "Place it under the assistant message that cites the links.",
            "Use meaningful page titles rather than raw URLs.",
          ]}
          dont={["Use it for inline citations; use InlineCitation instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The trigger is a button with <code>aria-expanded</code>, toggled by Enter or Space.</li>
          <li>Links are real anchors in a list and open in a new tab with <code>rel="noreferrer noopener"</code>.</li>
          <li>Focus rings use the design system focus token.</li>
        </ul>
      </Section>

      <Section title="API reference" description="Parts and their props.">
        <DocTable
          columns={["Part", "Props", "Description"]}
          rows={rows.map((r) => [<code>{r[0]}</code>, <code>{r[1]}</code>, r[2]])}
        />
      </Section>
    </PageShell>
  );
}
