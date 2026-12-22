import { createSignal, For, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Bubble, BubbleContent } from "../../../../packages/core/src/components/ai/Bubble";
import { Suggestions, Suggestion } from "../../../../packages/core/src/components/ai/Suggestion";
import "./Suggestion.css";

const sample = [
  "What are the latest trends in AI?",
  "How does machine learning work?",
  "Explain quantum computing",
  "Best practices for React development",
  "Tell me about TypeScript benefits",
  "How to optimize database queries?",
  "What is the difference between SQL and NoSQL?",
];

const suggestionsProps: PropRow[] = [
  ["label", "string", '"Suggestions"', "Accessible name of the group; a blank name reads as \"Suggestions\"; an aria-label attribute is ignored."],
  ["children", "JSX.Element", "-", "Suggestion buttons."],
  ["onKeyDown", "keydown handler", "-", "Runs before the arrow-key handling; preventDefault() in it skips the move."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "div attributes", "-", 'Forwarded to the div (id, style, data-* and so on); role is always "group".'],
];

const suggestionProps: PropRow[] = [
  ["suggestion", "string", "-", "Required. Prompt text; shown as the label when no children are given."],
  ["onSuggestionClick", "(suggestion: string) => void", "-", "Called with suggestion (not the children) on click, Enter or Space."],
  ["variant", '"secondary" | "primary" | "ghost"', '"secondary"', "Button style; any other value reads as \"secondary\"."],
  ["size", '"sm" | "md"', '"sm"', "Button height and padding; any other value reads as \"sm\"."],
  ["disabled", "boolean", "false", "Disables the button; arrow keys skip it."],
  ["children", "JSX.Element", "suggestion", "Custom label."],
  ["class", "string", "-", "Extra class names."],
  ["onClick", "click handler", "-", "Runs before onSuggestionClick; preventDefault() in it skips sending."],
  ["...rest", "button attributes", "-", 'Forwarded to the button (aria-label, title and so on); type defaults to "button".'],
];

const listProps: PropRow[] = [
  ["items", "string[]", "-", "Required. Prompts to render, one default Suggestion each; non-string, blank and duplicate entries drop."],
  ["onSelect", "(suggestion: string) => void", "-", "Called with the clicked prompt."],
  ["label", "string", '"Suggestions"', "Accessible name of the group."],
];

export default function SuggestionPage() {
  const [sent, setSent] = createSignal<string[]>([]);
  return (
    <PageShell
      title="Suggestion"
      section="AI Elements"
      description="A short prompt the user can send with one click. Group several in Suggestions for a scrollable row."
    >
      <Example
        layout="column"
        align="stretch"
        class="sgd__demo"
        code={`<Suggestions>
  <For each={prompts}>{(s) => (
    <Suggestion suggestion={s} onSuggestionClick={send} />
  )}</For>
</Suggestions>`}
      >
        <div class="sgd__log" aria-live="polite">
          <Show when={sent().length} fallback={<span class="sgd__empty">Click a suggestion to send it.</span>}>
            <For each={sent()}>{(m) => <Bubble align="end" variant="secondary"><BubbleContent>{m}</BubbleContent></Bubble>}</For>
          </Show>
        </div>
        <Suggestions>
          <For each={sample}>{(s) => (
            <Suggestion suggestion={s} onSuggestionClick={(t) => setSent((l) => [...l, t])} />
          )}</For>
        </Suggestions>
      </Example>

      <Section title="Usage">
        <Code code={`import { SuggestionList } from "@neaguio/design-system";

<SuggestionList items={["Explain quantum computing", "How does machine learning work?"]} onSelect={send} />`} />
      </Section>

      <Section title="Variants" description={<>Set <code>variant</code> and <code>size</code> per suggestion; disabled ones are skipped by arrow-key navigation.</>}>
        <Example
          align="stretch"
          class="sgd__demo"
          code={`<Suggestions label="Variants">
  <Suggestion suggestion="Secondary" />
  <Suggestion suggestion="Primary" variant="primary" />
  <Suggestion suggestion="Ghost" variant="ghost" />
  <Suggestion suggestion="Medium" size="md" />
  <Suggestion suggestion="Disabled" disabled />
</Suggestions>`}
        >
          <Suggestions label="Variants">
            <Suggestion suggestion="Secondary" />
            <Suggestion suggestion="Primary" variant="primary" />
            <Suggestion suggestion="Ghost" variant="ghost" />
            <Suggestion suggestion="Medium" size="md" />
            <Suggestion suggestion="Disabled" disabled />
          </Suggestions>
        </Example>
      </Section>

      <Section title="Narrow hosts" description="A chip wider than its host breaks inside the chip instead of pushing past the host; the row itself still scrolls.">
        <Example
          class="sgd__demo"
          code={`<div style={{ width: "200px" }}>
  <Suggestion suggestion="supercalifragilisticexpialidocioussupercalifragilisticexpialidocious" />
</div>`}
        >
          <div style={{ width: "200px", "max-width": "100%" }}>
            <Suggestion suggestion="supercalifragilisticexpialidocioussupercalifragilisticexpialidocious" />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            "Keep suggestions short and actionable, ideally under ten words.",
            "Place them above the prompt input or under an empty conversation.",
          ]}
          dont={["Show more than a handful at once; the row scrolls horizontally."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The row is a labelled <code>group</code> of native buttons; every suggestion is a Tab stop.</li>
          <li>Left/Right arrows (swapped in RTL) move focus between enabled suggestions, wrapping at the ends; Home and End jump to the first and last. Enter or Space sends.</li>
          <li>Focus rings use the design system focus token.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Suggestions" description="Scrollable row with arrow-key navigation.">
          <PropsTable rows={suggestionsProps} />
        </SubSection>
        <SubSection title="Suggestion" description="One pill button.">
          <PropsTable rows={suggestionProps} />
        </SubSection>
        <SubSection title="SuggestionList" description="Shortcut that renders a row from strings; takes no class or other attributes.">
          <PropsTable rows={listProps} />
        </SubSection>
      </Section>
    </PageShell>
  );
}
