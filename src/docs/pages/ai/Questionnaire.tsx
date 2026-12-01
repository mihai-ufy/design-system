import { createSignal, For, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Questionnaire, type QuestionnaireItem, type QuestionnaireAnswers } from "../../../components/ai/Questionnaire";
import "./Questionnaire.css";

const props = [
  ["items", "QuestionnaireItem[]", "-", "Questions, shown one at a time."],
  ["onSubmit", "(answers) => void", "-", "Called with { [name]: string | string[] } after the last step. Skipped questions are omitted."],
  ["onStepChange", "(index: number) => void", "-", "Called when the active question changes."],
  ["label", "string", '"Questionnaire"', "Accessible name of the form."],
  ["item.name", "string", "-", "Key in the answers."],
  ["item.prompt / description", "JSX.Element", "-", "Legend and helper text."],
  ["item.required", "boolean", "false", "Blocks Next and Submit while empty and hides Skip."],
  ["item.multiple", "boolean", "false", "Checkboxes; the answer is a string[]. Free text is added to the list."],
  ["item.choices", "{ value, label, disabled? }[]", "-", "Fixed options."],
  ["item.input", "{ label, placeholder? }", "-", "Free-text answer. In single mode it replaces the chosen option."],
];

const items: QuestionnaireItem[] = [
  { name: "direction", required: true, prompt: "What should we prototype next?", description: "Choose a direction or write your own.",
    choices: [{ value: "delegation", label: "Delegation" }, { value: "questions", label: "Question prompts" }],
    input: { label: "Another answer", placeholder: "Type another answer..." } },
  { name: "platforms", prompt: "Which platforms matter?", description: "Select all that apply.", multiple: true,
    choices: [{ value: "web", label: "Web" }, { value: "ios", label: "iOS" }, { value: "android", label: "Android" }] },
  { name: "notes", prompt: "Anything else we should know?", input: { label: "Notes", placeholder: "Optional" } },
];

export default function QuestionnairePage() {
  const [result, setResult] = createSignal<QuestionnaireAnswers>();
  return (
    <PageShell title="Questionnaire" section="AI Elements">
      <div class="qst">
        <p>Questionnaire lets an AI ask the user a series of multiple-choice or free-text questions, one step at a time, with progress, validation and Previous / Skip / Next / Submit actions.</p>

        <h2>Live example</h2>
        <Questionnaire items={items} onSubmit={setResult} />
        <Show when={result()}><pre>{JSON.stringify(result(), null, 2)}</pre></Show>

        <h2>Single question</h2>
        <Questionnaire items={[items[0]]} />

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
          <li>Do ask short, concrete questions with two to five choices, and offer free text when the choices may not fit.</li>
          <li>Do mark a question required only when the AI cannot continue without it.</li>
          <li>Don't use it for long forms; use Field components in a regular form instead.</li>
          <li>Don't put unrelated questions in one flow; keep each flow to one task.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Each question is a <code>fieldset</code> with the prompt as its <code>legend</code>; the description and error are linked with <code>aria-describedby</code>.</li>
          <li>Choices are native radios or checkboxes: arrow keys, Space and focus come from the browser.</li>
          <li>Progress is a <code>progressbar</code> with text such as "Question 2 of 3".</li>
          <li>Validation errors are announced through <code>role="alert"</code>; the free-text field gets <code>aria-invalid</code>.</li>
          <li>Enter in the text field moves to the next question or submits on the last one.</li>
        </ul>
      </div>
    </PageShell>
  );
}
