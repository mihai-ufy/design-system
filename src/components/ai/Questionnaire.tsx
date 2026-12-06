import { createEffect, createMemo, createSignal, createUniqueId, flush, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button } from "../Button";
import { createLastFocus } from "../lastFocus";
import "./Questionnaire.css";

export interface QuestionnaireChoice { value: string; label: JSX.Element; disabled?: boolean }
export interface QuestionnaireItem {
  /** Key in the submitted answers. */
  name: string;
  /** The question, rendered as the fieldset's legend. */
  prompt: JSX.Element;
  /** Helper text under the prompt, linked with aria-describedby. */
  description?: JSX.Element;
  /** Next and Submit show an error until it has an answer (spaces alone don't count), and Skip is hidden. Default false. */
  required?: boolean;
  /** Allow several choices (checkboxes, answer string[]) instead of one (radios, answer string). Default false. */
  multiple?: boolean;
  /** Fixed options: value is what the answers hold, label is shown, a disabled one can't be picked. */
  choices?: QuestionnaireChoice[];
  /**
   * Free-text field (label is its accessible name); the answer is the trimmed text. With multiple it is added after
   * the picked values; otherwise typing clears the picked choice and picking one clears the text.
   */
  input?: { label: string; placeholder?: string };
}
export type QuestionnaireAnswers = Record<string, string | string[]>;

export interface QuestionnaireProps {
  /** Questions, shown one at a time. */
  items: QuestionnaireItem[];
  /**
   * Called with the answers on Submit (or Skip) on the last question. Unanswered questions are omitted; Skip doesn't
   * clear an answer already given. Return a Promise to keep the form busy (locked, Submit loading) until it settles.
   */
  onSubmit?: ((answers: QuestionnaireAnswers) => void) | ((answers: QuestionnaireAnswers) => Promise<unknown>);
  /** Called with the new index when Next, Skip or Previous changes the question. */
  onStepChange?: (index: number) => void;
  /** Disables the questions and the Previous, Skip and Submit buttons (not `actions`). Default false. */
  disabled?: boolean;
  /**
   * Locks the questions and buttons like `disabled` (not `actions`), sets aria-busy and shows Submit loading (it stays
   * focusable), e.g. while the answers are being sent. Default false.
   */
  busy?: boolean;
  /** Extra controls for the action row, before Skip and Submit, e.g. a "Decline" button. `disabled` and `busy` don't lock them. */
  actions?: JSX.Element;
  /** Accessible name of the form. Default "Questionnaire". */
  label?: string;
  /** Extra class on the form. Questionnaire takes no other HTML attributes. */
  class?: string;
}

/**
 * Step-by-step question flow: one fieldset at a time, with validation and Skip / Next / Submit; a progress bar and
 * Previous when there is more than one question.
 */
export function Questionnaire(props: QuestionnaireProps) {
  const uid = createUniqueId();
  const [step, setStep] = createSignal(0);
  const [picked, setPicked] = createSignal<Record<string, string[]>>({});
  const [typed, setTyped] = createSignal<Record<string, string>>({});
  const [error, setError] = createSignal<string>();
  const [sending, setSending] = createSignal(false);
  // Read props.items once per change: an inline array literal is a getter that rebuilds its elements on every read.
  const items = createMemo(() => props.items);
  const total = () => items().length;
  const item = createMemo(() => items()[step()]);
  const busy = () => !!props.busy || sending();
  const locked = () => !!props.disabled || busy();
  const isLast = () => step() >= total() - 1;

  const answerOf = (it: QuestionnaireItem): string | string[] | undefined => {
    const sel = picked()[it.name] ?? [];
    const text = (typed()[it.name] ?? "").trim();
    if (it.multiple) { const all = text ? [...sel, text] : sel; return all.length ? all : undefined; }
    return text || sel[0] || undefined;
  };
  let fieldset!: HTMLFieldSetElement;
  let submitButton: HTMLButtonElement | undefined;
  const focus = createLastFocus();
  // Locking disables the fieldset, which drops focus from a choice or the text field (Enter there sends the answers):
  // it moves to Submit, which shows the send is pending and stays focusable (unless `disabled` disables it too).
  createEffect(locked, (on) => {
    const a = document.activeElement, last = focus.get();
    if (on && last && fieldset.contains(last) && (!a || a === document.body || fieldset.contains(a))) submitButton?.focus();
  }, { defer: true });
  const go = (n: number) => {
    const had = fieldset.form?.contains(document.activeElement);
    setError(undefined); setStep(n); props.onStepChange?.(n);
    if (!had) return;
    // The control that had focus may have gone with the step (Previous on the first question, Skip before a required
    // one, the text field): then focus moves to the new question, not to <body>.
    flush();
    const now = document.activeElement as HTMLButtonElement | null;
    if (!now || now === document.body || !now.isConnected || now.disabled) fieldset.focus();
  };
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
    items().forEach((it) => {
      const a = answerOf(it);
      if (a !== undefined) out[it.name] = a;
    });
    const pending = props.onSubmit?.(out);
    if (pending instanceof Promise) {
      setSending(true);
      const done = () => setSending(false);
      pending.then(done, done);
    }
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
      class={["ds-questionnaire", props.class]}
      aria-label={props.label ?? "Questionnaire"}
      novalidate
      aria-busy={busy() ? "true" : undefined}
      onSubmit={(e) => { e.preventDefault(); if (!locked()) isLast() ? submit() : next(); }}
      onFocusIn={focus.onFocusIn}
      onFocusOut={focus.onFocusOut}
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
        <fieldset ref={fieldset} tabindex={-1} class="ds-questionnaire__item" disabled={locked()} aria-describedby={[item().description && `${uid}-d`, `${uid}-e`].filter(Boolean).join(" ")} aria-required={item().required ? "true" : undefined}>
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
          <Show when={total() > 1}><Button size="sm" variant="ghost" disabled={locked() || step() === 0} onClick={() => go(step() - 1)}>Previous</Button></Show>
          <span class="ds-questionnaire__spacer" />
          {props.actions}
          <Show when={!item().required}><Button size="sm" variant="ghost" disabled={locked()} onClick={skip}>Skip</Button></Show>
          <Button ref={(el: HTMLButtonElement) => { submitButton = el; }} size="sm" type="submit" disabled={!!props.disabled} loading={busy()}>{isLast() ? "Submit" : "Next"}</Button>
        </div>
      </Show>
    </form>
  );
}
