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

/** Nothing drawable: null, a boolean, a blank string, or an array of only those. */
const isBlank = (value: unknown): boolean =>
  value == null || typeof value === "boolean" || (typeof value === "string" && !value.trim()) ||
  (Array.isArray(value) && value.every(isBlank));

/** A non-blank string, trimmed. Anything else (a number, a blank, `"   "`) draws nothing. */
const cleanString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

/** A non-blank string class, or undefined: a non-string class stringified into the class list (`class={123}` drew a `123` class). */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

interface CleanChoice { value: string; label: JSX.Element; disabled?: boolean }
type CleanItem = Omit<QuestionnaireItem, "required" | "multiple" | "choices" | "input" | "description"> & {
  required: boolean; multiple: boolean; choices: CleanChoice[];
  description?: JSX.Element; input?: { label: string; placeholder?: string };
};

/**
 * Only usable questions survive: a non-array reads as no questions (a string used to be walked as one character
 * per question), non-object entries and questions with no usable name or prompt draw nothing, only `=== true`
 * counts for required/multiple/disabled, choice values are non-blank strings deduplicated by value, and only an
 * input with a non-blank label counts. Duplicate names keep the first: answers are keyed by name, so two
 * questions sharing one would overwrite each other.
 */
function cleanItems(raw: unknown): CleanItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: CleanItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const name = cleanString((entry as QuestionnaireItem).name);
    if (!name || seen.has(name) || isBlank((entry as QuestionnaireItem).prompt)) continue;
    seen.add(name);
    const rawChoices = (entry as QuestionnaireItem).choices;
    const choices: QuestionnaireChoice[] = Array.isArray(rawChoices) ? rawChoices : [];
    const seenValues = new Set<string>();
    const cleanChoices: CleanChoice[] = [];
    for (const choice of choices) {
      if (!choice || typeof choice !== "object") continue;
      const value = cleanString((choice as QuestionnaireChoice).value);
      if (!value || seenValues.has(value) || isBlank((choice as QuestionnaireChoice).label)) continue;
      seenValues.add(value);
      cleanChoices.push({ value, label: (choice as QuestionnaireChoice).label, ...( (choice as QuestionnaireChoice).disabled === true ? { disabled: true } : {}) });
    }
    const rawInput = (entry as QuestionnaireItem).input;
    const inputLabel = rawInput && typeof rawInput === "object" ? cleanString(rawInput.label) : undefined;
    out.push({
      name, prompt: (entry as QuestionnaireItem).prompt,
      ...(!isBlank((entry as QuestionnaireItem).description) ? { description: (entry as QuestionnaireItem).description } : {}),
      required: (entry as QuestionnaireItem).required === true,
      multiple: (entry as QuestionnaireItem).multiple === true,
      choices: cleanChoices,
      ...(inputLabel ? { input: { label: inputLabel, placeholder: cleanString(rawInput?.placeholder) } } : {}),
    });
  }
  return out;
}

export interface QuestionnaireProps {
  /** Questions, shown one at a time. Only usable questions are shown: a non-array reads as none, entries without a
   * usable name or prompt drop out, and duplicate names keep the first. */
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
  /** Accessible name of the form. Only a non-blank string counts; anything else reads as the default. Default "Questionnaire". */
  label?: string;
  /** Extra class on the form. Only a non-blank string counts. Questionnaire takes no other HTML attributes. */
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
  // Clean props.items once per change: an inline array literal is a getter that rebuilds its elements on every
  // read, and cleaning per render would rebuild every question (and its prompt) each time.
  const items = createMemo(() => cleanItems(props.items));
  const total = () => items().length;
  // The step is clamped, not trusted: if items shrink under the current step, the form stays on the last
  // question instead of reading past the end and crashing.
  const safeStep = () => Math.min(step(), Math.max(total() - 1, 0));
  const item = createMemo(() => items()[safeStep()]);
  // Only `=== true` locks: a truthy string such as busy="false" used to lock the whole form.
  const busy = () => props.busy === true || sending();
  const locked = () => props.disabled === true || busy();
  const isLast = () => safeStep() >= total() - 1;

  const answerOf = (it: CleanItem): string | string[] | undefined => {
    const valid = new Set(it.choices.map((c) => c.value));
    const sel = (picked()[it.name] ?? []).filter((v) => valid.has(v));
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
    const target = Math.max(0, Math.min(n, total() - 1));
    if (total() === 0) return;
    const had = fieldset.form?.contains(document.activeElement);
    setError(undefined); setStep(target);
    if (typeof props.onStepChange === "function") props.onStepChange(target);
    if (!had) return;
    // The control that had focus may have gone with the step (Previous on the first question, Skip before a required
    // one, the text field): then focus moves to the new question, not to <body>.
    flush();
    const now = document.activeElement as HTMLButtonElement | null;
    if (!now || now === document.body || !now.isConnected || now.disabled) fieldset.focus();
  };
  const validate = () => {
    const it = item();
    if (!it) return false;
    if (it.required && answerOf(it) === undefined) { setError("Please answer this question to continue."); return false; }
    setError(undefined);
    return true;
  };
  const next = () => { if (validate() && !isLast()) go(safeStep() + 1); };
  const skip = () => { if (isLast()) submit(true); else go(safeStep() + 1); };
  const submit = (skipping = false) => {
    if (!skipping && !validate()) return;
    const out: QuestionnaireAnswers = {};
    items().forEach((it) => {
      const a = answerOf(it);
      if (a !== undefined) out[it.name] = a;
    });
    if (typeof props.onSubmit !== "function") return;
    const pending = props.onSubmit(out);
    if (pending instanceof Promise) {
      setSending(true);
      const done = () => setSending(false);
      pending.then(done, done);
    }
  };
  const choose = (it: CleanItem, value: string, on: boolean) => {
    setError(undefined);
    if (it.multiple) {
      const cur = picked()[it.name] ?? [];
      setPicked({ ...picked(), [it.name]: on ? [...cur, value] : cur.filter((v) => v !== value) });
    } else {
      setPicked({ ...picked(), [it.name]: [value] });
      setTyped({ ...typed(), [it.name]: "" });
    }
  };
  const type = (it: CleanItem, text: string) => {
    setError(undefined);
    setTyped({ ...typed(), [it.name]: text });
    if (!it.multiple && text) setPicked({ ...picked(), [it.name]: [] });
  };

  return (
    <form
      class={["ds-questionnaire", cleanClass(props.class)]}
      aria-label={cleanString(props.label) ?? "Questionnaire"}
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
            aria-valuenow={safeStep() + 1}
            aria-valuetext={`Question ${safeStep() + 1} of ${total()}`}
          >
            <span class="ds-questionnaire__progress-text" dir="auto">{safeStep() + 1} of {total()}</span>
            <span class="ds-questionnaire__track" aria-hidden="true">
              <span class="ds-questionnaire__bar" style={{ width: `${((safeStep() + 1) / total()) * 100}%` }} />
            </span>
          </div>
        </Show>
        <fieldset ref={fieldset} tabindex={-1} class="ds-questionnaire__item" disabled={locked()} aria-describedby={[item()!.description && `${uid}-d`, `${uid}-e`].filter(Boolean).join(" ")} aria-required={item()!.required ? "true" : undefined}>
          <legend class="ds-questionnaire__title">{item()!.prompt}</legend>
          <Show when={item()!.description}><p id={`${uid}-d`} class="ds-questionnaire__description">{item()!.description}</p></Show>
          <div class="ds-questionnaire__choices">
            <For each={item()!.choices}>{(c) => (
              <label class="ds-questionnaire__choice">
                <input
                  class="ds-questionnaire__control"
                  type={item()!.multiple ? "checkbox" : "radio"}
                  name={`${uid}-${item()!.name}`}
                  value={c.value}
                  disabled={c.disabled}
                  checked={(picked()[item()!.name] ?? []).includes(c.value)}
                  onChange={(e) => choose(item()!, c.value, e.currentTarget.checked)}
                />
                <span class="ds-questionnaire__label">{c.label}</span>
              </label>
            )}</For>
            <Show when={item()!.input}>
              <input
                class="ds-questionnaire__input"
                type="text"
                name={`${uid}-${item()!.name}-text`}
                aria-label={item()!.input!.label}
                placeholder={item()!.input!.placeholder}
                aria-invalid={error() ? "true" : undefined}
                value={typed()[item()!.name] ?? ""}
                onInput={(e) => type(item()!, e.currentTarget.value)}
              />
            </Show>
          </div>
          <p id={`${uid}-e`} class="ds-questionnaire__error" role="alert">{error()}</p>
        </fieldset>
        <div class="ds-questionnaire__actions">
          <Show when={total() > 1}><Button size="sm" variant="ghost" disabled={locked() || safeStep() === 0} onClick={() => go(safeStep() - 1)}>Previous</Button></Show>
          <span class="ds-questionnaire__spacer" />
          {props.actions}
          <Show when={!item()!.required}><Button size="sm" variant="ghost" disabled={locked()} onClick={skip}>Skip</Button></Show>
          <Button ref={(el: HTMLButtonElement) => { submitButton = el; }} size="sm" type="submit" disabled={props.disabled === true} loading={busy()}>{isLast() ? "Submit" : "Next"}</Button>
        </div>
      </Show>
    </form>
  );
}
