import { createSignal, For, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Suggestions, Suggestion } from "../../../components/ai/Suggestion";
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

const props = [
  ["Suggestions › label", "string", '"Suggestions"', "Accessible name of the group."],
  ["Suggestion › suggestion", "string", "-", "Prompt text; shown as the label when no children are given."],
  ["Suggestion › onSuggestionClick", "(s: string) => void", "-", "Called with the prompt on click."],
  ["Suggestion › variant", '"secondary" | "primary" | "ghost"', '"secondary"', "Button style."],
  ["Suggestion › size", '"sm" | "md"', '"sm"', "Button size."],
  ["SuggestionList › items", "string[]", "-", "Shortcut rendering a Suggestions row from strings."],
];

export default function SuggestionPage() {
  const [sent, setSent] = createSignal<string[]>([]);
  return (
    <PageShell title="Suggestion" section="AI Elements">
      <div class="sgd">
        <p>Suggestion is a short prompt the user can send with one click. Group several in Suggestions for a scrollable row.</p>
        <h2>Example</h2>
        <div class="sgd__box">
          <div class="sgd__log" aria-live="polite">
            <Show when={sent().length} fallback={<span class="sgd__empty">Click a suggestion to send it.</span>}>
              <For each={sent()}>{(m) => <div class="sgd__msg">{m}</div>}</For>
            </Show>
          </div>
          <Suggestions>
            <For each={sample}>{(s) => (
              <Suggestion suggestion={s} onSuggestionClick={(t) => setSent((l) => [...l, t])} />
            )}</For>
          </Suggestions>
        </div>

        <h2>Variants</h2>
        <div class="sgd__box">
          <Suggestions label="Variants">
            <Suggestion suggestion="Secondary" />
            <Suggestion suggestion="Primary" variant="primary" />
            <Suggestion suggestion="Ghost" variant="ghost" />
            <Suggestion suggestion="Medium" size="md" />
            <Suggestion suggestion="Disabled" disabled />
          </Suggestions>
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
          <li>Do keep suggestions short and actionable, ideally under ten words.</li>
          <li>Do place them above the prompt input or under an empty conversation.</li>
          <li>Don't show more than a handful at once; the row scrolls horizontally.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The row is a labelled <code>group</code> of native buttons.</li>
          <li>Left/Right arrows, Home and End move focus between suggestions; Enter or Space sends.</li>
          <li>Focus rings use the design system focus token.</li>
        </ul>
      </div>
    </PageShell>
  );
}
