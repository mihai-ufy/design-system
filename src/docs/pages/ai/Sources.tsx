import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Sources, SourcesTrigger, SourcesContent, Source } from "../../../../packages/core/src/components/ai/Sources";
import { Button } from "../../../../packages/core/src/components/Button";
import "./Sources.css";

const mock = [
  { href: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API", title: "Fetch API - MDN Web Docs" },
  { href: "https://docs.solidjs.com/", title: "SolidJS Documentation" },
  { href: "https://kobalte.dev/docs/core/overview/introduction", title: "Kobalte - Introduction" },
];

const api: { name: string; desc: string; rows: PropRow[] }[] = [
  { name: "Sources", desc: "Collapsible root (a <div>) wrapping the trigger and content; closed by default. Takes no attributes besides class.", rows: [
    ["children", "JSX.Element", "-", "A SourcesTrigger and a SourcesContent."],
    ["open", "boolean", "-", "Controlled open state: a press on the trigger then only calls onOpenChange."],
    ["defaultOpen", "boolean", "false", "Initial open state when uncontrolled."],
    ["onOpenChange", "(open: boolean) => void", "-", "Called with the new state when the trigger is pressed, also when controlled."],
    ["class", "string", "-", "Extra class names on the root <div>."],
  ] },
  { name: "SourcesTrigger", desc: "The toggle button: the label and a chevron that turns while open. Takes no class or other attributes.", rows: [
    ["count", "number", "-", "Required. Number of sources, for the default label (\"Used 1 source\", \"Used 3 sources\"); fractions round down, negatives and non-finite values read as 0. Required even with children."],
    ["children", "JSX.Element", '"Used N sources"', "Replaces the default label; the chevron stays."],
  ] },
  { name: "SourcesContent", desc: "The list (<ul>) under the trigger; unmounted while closed, once its closing animation ends.", rows: [
    ["children", "JSX.Element", "-", "Source items."],
  ] },
  { name: "Source", desc: "A list item with a link that opens in a new tab.", rows: [
    ["href", "string", "-", "Required. Link target. A blank or dangerous (`javascript:`, `data:`, `vbscript:`) target renders nothing."],
    ["title", "string", "href", "Link text, after a book icon. A blank title reads as the href."],
    ["children", "JSX.Element", "-", "Replaces the icon and the title inside the link."],
  ] },
  { name: "SourcesList", desc: "Shortcut: a Sources with a counting SourcesTrigger and one Source per item. Takes no open, onOpenChange or class.", rows: [
    ["sources", "SourceItem[]", "-", "Required. Links to list, each { href, title }; items without a usable href and repeats of an href are dropped, so the trigger counts the links drawn."],
    ["defaultOpen", "boolean", "false", "Initial open state."],
  ] },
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
        code={`const sources = [
  { href: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API", title: "Fetch API - MDN Web Docs" },
  { href: "https://docs.solidjs.com/", title: "SolidJS Documentation" },
  { href: "https://kobalte.dev/docs/core/overview/introduction", title: "Kobalte - Introduction" },
];

<Sources defaultOpen>
  <SourcesTrigger count={sources.length} />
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

      <Section title="In a narrow host" description={<>A long title or a bare URL ellipsizes inside a 200px host instead of pushing it sideways.</>}>
        <Example
          align="stretch"
          class="src__demo"
          code={`<div style={{ width: "min(100%, 200px)" }}>
  <Sources defaultOpen>
    <SourcesTrigger count={2} />
    <SourcesContent>
      <Source href="https://example.com/" title="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA.example.com/path" />
      <Source href="https://AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA.example.com/path" />
    </SourcesContent>
  </Sources>
</div>`}
        >
          <div style={{ width: "min(100%, 200px)" }}>
            <Sources defaultOpen>
              <SourcesTrigger count={2} />
              <SourcesContent>
                <Source href="https://example.com/" title="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA.example.com/path" />
                <Source href="https://AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA.example.com/path" />
              </SourcesContent>
            </Sources>
          </div>
        </Example>
      </Section>

      <Section title="Usage">
        <Code code={`import { SourcesList } from "@neaguio/design-system";

<SourcesList sources={[{ href: "https://docs.solidjs.com/", title: "SolidJS Documentation" }]} />`} />
      </Section>

      <Section title="Controlled" description={<>Drive the open state with <code>open</code> and <code>onOpenChange</code>.</>}>
        <Example
          layout="column"
          align="stretch"
          minHeight={260}
          class="src__demo"
          code={`const [open, setOpen] = createSignal(false);

<Button size="sm" variant="secondary" onClick={() => setOpen(!open())}>{open() ? "Collapse" : "Expand"}</Button>
<span>State: {open() ? "open" : "closed"}</span>
<Sources open={open()} onOpenChange={setOpen}>
  <SourcesTrigger count={2} />
  <SourcesContent>
    <Source href="https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API" title="Fetch API - MDN Web Docs" />
    <Source href="https://docs.solidjs.com/" title="SolidJS Documentation" />
  </SourcesContent>
</Sources>`}
        >
          <div class="src__bar">
            <Button size="sm" variant="secondary" onClick={() => setOpen(!open())}>{open() ? "Collapse" : "Expand"}</Button>
            <span class="src__state">State: {open() ? "open" : "closed"}</span>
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
          <li>The trigger is a button with <code>aria-expanded</code> (and <code>aria-controls</code> while open), toggled by Enter or Space; its chevron is hidden from assistive technology.</li>
          <li>Links are real anchors in a list and open in a new tab with <code>rel="noreferrer noopener"</code>.</li>
          <li>Focus rings use the design system focus token.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <For each={api}>{(part) => (
          <SubSection title={part.name} description={part.desc}>
            <PropsTable rows={part.rows} />
          </SubSection>
        )}</For>
      </Section>
    </PageShell>
  );
}
