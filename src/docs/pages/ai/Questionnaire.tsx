import { createSignal, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Button } from "../../../../packages/core/src/components/Button";
import { Questionnaire, type QuestionnaireItem, type QuestionnaireAnswers } from "../../../../packages/core/src/components/ai/Questionnaire";
import "./Questionnaire.css";

const props: PropRow[] = [
  ["items", "QuestionnaireItem[]", "-", "Required. Questions, shown one at a time. Only usable questions are shown: a non-array reads as none, entries without a usable name or prompt drop out, and duplicate names keep the first."],
  ["onSubmit", "(answers) => void | Promise", "-", "Called with { [name]: string | string[] } on Submit (or Skip) on the last question. Unanswered questions are omitted; Skip doesn't clear an answer already given. A returned Promise keeps the form busy until it settles."],
  ["busy", "boolean", "false", "Locks the questions and buttons, sets aria-busy and shows Submit loading (it stays focusable), e.g. while the answers are sent. Only boolean true counts."],
  ["disabled", "boolean", "false", "Disables the questions and the Previous, Skip and Submit buttons. Only boolean true counts."],
  ["actions", "JSX.Element", "-", "Extra controls in the action row, before Skip and Submit (e.g. Decline). disabled and busy don't lock them."],
  ["onStepChange", "(index: number) => void", "-", "Called with the new index when Next, Skip or Previous changes the question."],
  ["label", "string", '"Questionnaire"', "Accessible name of the form. Only a non-blank string counts; anything else reads as the default."],
  ["class", "string", "-", "Extra class names on the form. Only a non-blank string counts. Questionnaire takes no other HTML attributes."],
  ["item.name", "string", "-", "Required. Key in the answers."],
  ["item.prompt / description", "JSX.Element", "-", "The question (required, rendered as the legend) and helper text under it."],
  ["item.required", "boolean", "false", "Next and Submit show an error while it has no answer (spaces alone don't count); hides Skip."],
  ["item.multiple", "boolean", "false", "Checkboxes; the answer is a string[]. Free text is added at the end of the list."],
  ["item.choices", "{ value, label, disabled? }[]", "-", "Fixed options; value goes in the answers, label is shown."],
  ["item.input", "{ label, placeholder? }", "-", "Free-text field named by label; the answer is the trimmed text. In single mode typing clears the chosen option and choosing one clears the text."],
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
    <PageShell
      title="Questionnaire"
      section="AI Elements"
      description="Lets an AI ask the user a series of multiple-choice or free-text questions, one step at a time, with progress, validation and Previous / Skip / Next / Submit actions."
    >
      <Example
        layout="column"
        align="stretch"
        class="qst__demo"
        code={`const items: QuestionnaireItem[] = [
  { name: "direction", required: true, prompt: "What should we prototype next?", description: "Choose a direction or write your own.",
    choices: [{ value: "delegation", label: "Delegation" }, { value: "questions", label: "Question prompts" }],
    input: { label: "Another answer", placeholder: "Type another answer..." } },
  { name: "platforms", prompt: "Which platforms matter?", description: "Select all that apply.", multiple: true,
    choices: [{ value: "web", label: "Web" }, { value: "ios", label: "iOS" }, { value: "android", label: "Android" }] },
  { name: "notes", prompt: "Anything else we should know?", input: { label: "Notes", placeholder: "Optional" } },
];
const [result, setResult] = createSignal<QuestionnaireAnswers>();

<Questionnaire items={items} onSubmit={setResult} />
<Show when={result()}><pre>{JSON.stringify(result(), null, 2)}</pre></Show>`}
      >
        <Questionnaire items={items} onSubmit={setResult} />
        <Show when={result()}><pre class="qst__out" dir="ltr">{JSON.stringify(result(), null, 2)}</pre></Show>
      </Example>

      <Section title="Usage">
        <Code code={`import { Questionnaire } from "@neaguio/design-system";

<Questionnaire items={items} onSubmit={(answers) => reply(answers)} />`} />
      </Section>

      <Section title="Single question" description="With one item the progress bar and Previous button are hidden.">
        <Example align="stretch" class="qst__demo" code={`<Questionnaire items={[items[0]]} />`}>
          <Questionnaire items={[items[0]]} />
        </Example>
      </Section>

      <Section title="Sending and declining" description="Return a Promise from onSubmit to lock the form until it settles; add other actions with actions.">
        <Example align="stretch" class="qst__demo" code={`<Questionnaire
  items={[items[0]]}
  onSubmit={() => new Promise((r) => setTimeout(r, 1500))} // stands in for sending the answers: busy until it settles
  actions={<Button size="sm" variant="ghost">Decline</Button>}
/>`}>
          <Questionnaire
            items={[items[0]]}
            onSubmit={() => new Promise((r) => setTimeout(r, 1500))}
            actions={<Button size="sm" variant="ghost">Decline</Button>}
          />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a 160px host the form stays inside it: long prompts and choice labels break inside, and the action row wraps instead of crushing its buttons.">
        <Example class="qst__demo" code={`<div style={{ width: "160px" }}>
  <Questionnaire items={[
    { name: "direction", required: true, prompt: "Whatshouldweprototypenegt?",
      choices: [{ value: "delegation", label: "Delegationandcoordination" }, { value: "questions", label: "Questionprompts" }],
      input: { label: "Another answer", placeholder: "Type another answer..." } },
    { name: "platforms", prompt: "Which platforms matter?", multiple: true,
      choices: [{ value: "web", label: "Web" }, { value: "ios", label: "iOS" }, { value: "android", label: "Android" }] },
  ]} />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Questionnaire items={[
              { name: "direction", required: true, prompt: "Whatshouldweprototypenegt?",
                choices: [{ value: "delegation", label: "Delegationandcoordination" }, { value: "questions", label: "Questionprompts" }],
                input: { label: "Another answer", placeholder: "Type another answer..." } },
              { name: "platforms", prompt: "Which platforms matter?", multiple: true,
                choices: [{ value: "web", label: "Web" }, { value: "ios", label: "iOS" }, { value: "android", label: "Android" }] },
            ]} />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            "Ask short, concrete questions with two to five choices, and offer free text when the choices may not fit.",
            "Mark a question required only when the AI cannot continue without it.",
          ]}
          dont={[
            "Use it for long forms; use Field components in a regular form instead.",
            "Put unrelated questions in one flow; keep each flow to one task.",
          ]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Each question is a <code>fieldset</code> with the prompt as its <code>legend</code>; the description and error are linked with <code>aria-describedby</code>.</li>
          <li>Choices are native radios or checkboxes: arrow keys, Space and focus come from the browser.</li>
          <li>Progress is a <code>progressbar</code> with text such as "Question 2 of 3".</li>
          <li>Validation errors are announced through <code>role="alert"</code>; the free-text field gets <code>aria-invalid</code>.</li>
          <li>Enter in the text field moves to the next question or submits on the last one.</li>
          <li>While busy the form has <code>aria-busy</code> and the Submit button shows a spinner; the other controls are disabled and Submit is <code>aria-disabled</code> (it stays focusable), so a second submit is impossible. Controls in <code>actions</code> are not locked.</li>
          <li>When a step change takes the focused control away (Previous on the first question, Skip onto a required one, the text field), focus moves to the new question; when sending locks the field you were in, focus moves to Submit.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
