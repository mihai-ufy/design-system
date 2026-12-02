import "./Questionnaire.css";
import { createSignal, createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button } from "../Button";

export interface QuestionnaireChoice { value: string; label: JSX.Element; disabled?: boolean }
export interface QuestionnaireItem {
  /** Key in the submitted answers. */
  name: string;
  prompt: JSX.Element;
  description?: JSX.Element;
  required?: boolean;
  /** Allow several choices (checkboxes) instead of one (radios). */
  multiple?: boolean;
  choices?: QuestionnaireChoice[];
  /** Free-text answer alongside (or instead of) the fixed choices. */
  input?: { label: string; placeholder?: string };
}
export type QuestionnaireAnswers = Record<string, string | string[]>;

export interface QuestionnaireProps {
  items: QuestionnaireItem[];
  /** Called with the answers once the last question is submitted. Skipped questions are omitted. */
  onSubmit?: (answers: QuestionnaireAnswers) => void;
  /** Called whenever the active step changes. */
  onStepChange?: (index: number) => void;
  /** Accessible name of the form. */
  label?: string;
  class?: string;
}

/** Step-by-step question flow: one fieldset at a time, with progress, validation and Previous / Skip / Next / Submit. */
export function Questionnaire(props: QuestionnaireProps) {
  const uid = createUniqueId();
  const [step, setStep] = createSignal(0);
  const [picked, setPicked] = createSignal<Record<string, string[]>>({});
  const [typed, setTyped] = createSignal<Record<string, string>>({});
  const [error, setError] = createSignal<string>();
  const total = () => props.items.length;
  const item = () => props.items[step()];
  const isLast = () => step() >= total() - 1;

  const answerOf = (it: QuestionnaireItem): string | string[] | undefined => {
    const sel = picked()[it.name] ?? [];
    const text = (typed()[it.name] ?? "").trim();
    if (it.multiple) { const all = text ? [...sel, text] : sel; return all.length ? all : undefined; }
    return text || sel[0] || undefined;
  };
  const go = (n: number) => { setError(undefined); setStep(n); props.onStepChange?.(n); };
  const validate = () => {
    const it = item();
    if (it.required && answerOf(it) === undefined) { setError("Please answer this question to continue."); return false; }
    setError(undefined);
    return true;
  };
  const next = () => { if (validate() && !isLast()) go(step() + 1); };
  const skip = () => { if (isLast()) submit(true); else go(step() + 1); };
  const submit = (skipping = false) => {
    if (!skipping && !validate()) return;
    const out: QuestionnaireAnswers = {};
    props.items.forEach((it) => {
      const a = answerOf(it);
      if (a !== undefined) out[it.name] = a;
    });
    props.onSubmit?.(out);
  };
  const choose = (it: QuestionnaireItem, value: string, on: boolean) => {
    setError(undefined);
    if (it.multiple) {
      const cur = picked()[it.name] ?? [];
      setPicked({ ...picked(), [it.name]: on ? [...cur, value] : cur.filter((v) => v !== value) });
    } else {
      setPicked({ ...picked(), [it.name]: [value] });
      setTyped({ ...typed(), [it.name]: "" });
    }
  };
  const type = (it: QuestionnaireItem, text: string) => {
    setError(undefined);
    setTyped({ ...typed(), [it.name]: text });
    if (!it.multiple && text) setPicked({ ...picked(), [it.name]: [] });
  };

  return (
    <form
      class={`ds-questionnaire ${props.class ?? ""}`.trim()}
      aria-label={props.label ?? "Questionnaire"}
      novalidate
      onSubmit={(e) => { e.preventDefault(); isLast() ? submit() : next(); }}
    >
      <Show when={total() > 0}>
        <Show when={total() > 1}>
          <div
            class="ds-questionnaire__progress"
            role="progressbar"
            aria-label="Progress"
            aria-valuemin="1"
            aria-valuemax={total()}
            aria-valuenow={step() + 1}
            aria-valuetext={`Question ${step() + 1} of ${total()}`}
          >
            <span class="ds-questionnaire__progress-text" dir="auto">{step() + 1} of {total()}</span>
            <span class="ds-questionnaire__track" aria-hidden="true">
              <span class="ds-questionnaire__bar" style={{ width: `${((step() + 1) / total()) * 100}%` }} />
            </span>
          </div>
        </Show>
        <fieldset class="ds-questionnaire__item" aria-describedby={[item().description && `${uid}-d`, `${uid}-e`].filter(Boolean).join(" ")} aria-required={item().required ? "true" : undefined}>
          <legend class="ds-questionnaire__title">{item().prompt}</legend>
          <Show when={item().description}><p id={`${uid}-d`} class="ds-questionnaire__description">{item().description}</p></Show>
          <div class="ds-questionnaire__choices">
            <For each={item().choices ?? []}>{(c) => (
              <label class="ds-questionnaire__choice">
                <input
                  class="ds-questionnaire__control"
                  type={item().multiple ? "checkbox" : "radio"}
                  name={`${uid}-${item().name}`}
                  value={c.value}
                  disabled={c.disabled}
                  checked={(picked()[item().name] ?? []).includes(c.value)}
                  onChange={(e) => choose(item(), c.value, e.currentTarget.checked)}
                />
                <span class="ds-questionnaire__label">{c.label}</span>
              </label>
            )}</For>
            <Show when={item().input}>
              <input
                class="ds-questionnaire__input"
                type="text"
                name={`${uid}-${item().name}-text`}
                aria-label={item().input!.label}
                placeholder={item().input!.placeholder}
                aria-invalid={error() ? "true" : undefined}
                value={typed()[item().name] ?? ""}
                onInput={(e) => type(item(), e.currentTarget.value)}
              />
            </Show>
          </div>
          <p id={`${uid}-e`} class="ds-questionnaire__error" role="alert">{error()}</p>
        </fieldset>
        <div class="ds-questionnaire__actions">
          <Show when={total() > 1}><Button size="sm" variant="ghost" disabled={step() === 0} onClick={() => go(step() - 1)}>Previous</Button></Show>
          <span class="ds-questionnaire__spacer" />
          <Show when={!item().required}><Button size="sm" variant="ghost" onClick={skip}>Skip</Button></Show>
          <Show when={!isLast()} fallback={<Button size="sm" type="submit">Submit</Button>}>
            <Button size="sm" type="submit">Next</Button>
          </Show>
        </div>
      </Show>
    </form>
  );
}
