import "./field-base.css";
import "./Combobox.css";
import { createEffect, createMemo, createSignal, createUniqueId, For, Show, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";
import { Icon } from "../icons/Icon";
import { check, x } from "../icons/glyphs";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxBaseProps {
  /** Entries without a usable value or a non-blank label, and duplicate values (first wins), draw nothing; a non-array reads as no options. */
  options: ComboboxOption[];
  label: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  /** Custom filter; defaults to case-insensitive substring match on the label. */
  filter?: (option: ComboboxOption, query: string) => boolean;
  /** Selected values (always an array here); entries that are not non-empty strings draw nothing. */
  selected: string[];
  multiple?: boolean;
  onSelect: (value: string) => void;
  onRemoveLast?: () => void;
}

interface CleanOption { value: string; label: string; disabled?: boolean }

/**
 * Usable options only: a non-array reads as no options; entries without a non-empty string (or finite-number)
 * value or a non-blank string label drop out, only boolean `true` disables, and duplicate values keep their
 * first (a repeated value would draw the same option id twice, and aria-activedescendant could not tell them apart).
 */
function cleanOptions(raw: unknown): CleanOption[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(), out: CleanOption[] = [];
  for (const o of raw) {
    if (!o || typeof o !== "object") continue;
    const r = o as Record<string, unknown>;
    const value = typeof r.value === "string" && r.value ? r.value : typeof r.value === "number" && Number.isFinite(r.value) ? String(r.value) : undefined;
    if (value === undefined || seen.has(value) || typeof r.label !== "string" || !r.label.trim()) continue;
    seen.add(value);
    out.push({ value, label: r.label, disabled: r.disabled === true ? true : undefined });
  }
  return out;
}

/** A string with something in it, as given; anything else (blank, non-string) reads as none. */
const usableText = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v : undefined);

/**
 * A class value with no degenerate entries: a non-blank string, or an array with its non-string/blank entries
 * dropped. A number such as `class={123}` (or an object, whose keys Solid would turn into classes) draws no class.
 */
function cleanClass(value: unknown): string | string[] | undefined {
  if (typeof value === "string") return value.trim() ? value : undefined;
  if (Array.isArray(value)) {
    const cleaned: string[] = [];
    for (const entry of value) {
      const c = cleanClass(entry);
      if (typeof c === "string") cleaned.push(c);
      else if (c) cleaned.push(...c);
    }
    return cleaned.length ? cleaned : undefined;
  }
  return undefined;
}

/** Selected values as drawn: an array of non-empty strings only, so a stray entry draws no blank chip or hidden input. */
function cleanSelected(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((v): v is string => typeof v === "string" && v !== "") : [];
}

/** Shared engine behind Combobox and MultiSelect: ARIA 1.2 combobox with a listbox popup. */
export function ComboboxBase(props: ComboboxBaseProps) {
  const uid = createUniqueId();
  const id = `ds-combobox-${uid}`;
  const [query, setQuery] = createSignal("");
  const [typing, setTyping] = createSignal(false);
  const [open, setOpen] = createSignal(false);
  const [active, setActive] = createSignal(0);
  // Open above the control when the 240px list would run past the viewport bottom, instead of cutting off options.
  const [up, setUp] = createSignal(false);
  let inputEl: HTMLInputElement | undefined;
  let anchorEl: HTMLDivElement | undefined;
  const options = createMemo(() => cleanOptions(props.options));
  const selected = () => cleanSelected(props.selected);
  const labelText = () => usableText(props.label);
  const errorText = () => usableText(props.error);
  const hintText = () => usableText(props.hint);
  const nameText = () => { const n = usableText(props.name); return n?.trim(); };
  const placeholderText = () => (typeof props.placeholder === "string" ? props.placeholder : undefined);
  const isDisabled = () => props.disabled === true;
  const isMultiple = () => props.multiple === true;
  const labelOf = (v: string) => options().find((o) => o.value === v)?.label ?? v; // A value with no option (e.g. a stale saved one) still names its chip instead of rendering an empty one.
  const shown = () => options().filter((o) =>
    !typing() || (typeof props.filter === "function" ? props.filter(o, query()) : o.label.toLowerCase().includes(query().toLowerCase())));
  const text = () => (typing() || isMultiple() ? query() : labelOf(selected()[0] ?? ""));
  const close = () => { setOpen(false); setTyping(false); setQuery(""); };
  // Reopening starts on the selected option (or the first), not wherever the last session left off.
  // Disabled options are never the active one (Select does the same): opening lands on the selected enabled
  // option, else the first enabled one, and arrows skip over disabled ones instead of dead-ending on Enter.
  const firstEnabled = (list: ComboboxOption[]) => list.findIndex((o) => !o.disabled);
  const fitsBelow = () => typeof window !== "undefined" && !!anchorEl && anchorEl.getBoundingClientRect().bottom + 248 > window.innerHeight;
  const show = () => {
    if (open()) return;
    const list = shown();
    const sel = selected();
    const found = list.findIndex((o) => sel.includes(o.value) && !o.disabled);
    setActive(Math.max(0, found >= 0 ? found : firstEnabled(list)));
    setUp(fitsBelow());
    setOpen(true);
  };
  // `up` is decided at open time, but scrolling or resizing can carry the anchor past the viewport bottom while
  // the list is open (the spec's listbox_inside_viewport caught exactly that): re-decide on either, while open.
  createEffect(open, (isOpen) => {
    if (!isOpen || typeof window === "undefined") return;
    const update = () => setUp(fitsBelow());
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    onCleanup(() => { window.removeEventListener("resize", update); window.removeEventListener("scroll", update, true); });
  });
  const pick = (o: ComboboxOption | undefined) => {
    if (!o || o.disabled) return;
    props.onSelect(o.value);
    if (isMultiple()) {
      // The list un-filters as the query clears, so an index kept from the filtered list would name a
      // different option: point at the picked one, so a following Enter re-picks it instead of another.
      setQuery(""); setTyping(false);
      // Index into the full option list, not shown(): shown() still reads the filtered list in this batch.
      const i = options().findIndex((x) => x.value === o.value);
      if (i >= 0) setActive(i);
    } else close();
  };
  // Focus stays in the input, so the browser does not scroll the list to the active option by itself.
  createEffect(() => (open() ? shown()[active()]?.value : undefined), (v) => {
    if (v !== undefined) document.getElementById(`${id}-opt-${v}`)?.scrollIntoView({ block: "nearest" });
  });
  const move = (d: number) => {
    const list = shown();
    if (!list.some((o) => !o.disabled)) return;
    let i = active();
    for (let step = 0; step < list.length; step++) {
      i = (i + d + list.length) % list.length;
      if (!list[i].disabled) { setActive(i); return; }
    }
  };
  const onKeyDown: JSX.EventHandler<HTMLInputElement, KeyboardEvent> = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open()) show(); else move(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Enter" && open()) {
      e.preventDefault();
      pick(shown()[active()]);
    } else if (e.key === "Escape" && open()) {
      e.preventDefault();
      close();
    } else if (e.key === "Backspace" && isMultiple() && !query()) {
      props.onRemoveLast?.();
    }
  };
  return (
    <div class={["ds-field ds-combobox", cleanClass(props.class)]} style={props.style}>
      <Show when={labelText()}>
        <label class="ds-field__label" for={id}>{labelText()}</label>
      </Show>
      <div class="ds-combobox__anchor" ref={anchorEl}>
        <div class={["ds-combobox__control", errorText() && "ds-combobox__control--invalid", isDisabled() && "ds-combobox__control--disabled"]}>
          <Show when={isMultiple()}>
            <For each={selected()}>{(v) => (
              <span class="ds-combobox__chip">
                {labelOf(v)}
                <button type="button" class="ds-combobox__chip-remove" tabindex="-1" disabled={isDisabled()}
                  aria-label={`Remove ${labelOf(v)}`} onClick={() => { if (isDisabled()) return; props.onSelect(v); inputEl?.focus(); }}><Icon name="x" fallback={x} size={12} /></button>
              </span>
            )}</For>
          </Show>
          <input
            ref={inputEl}
            id={id}
            class="ds-combobox__input"
            role="combobox"
            autocomplete="off"
            aria-autocomplete="list"
            aria-expanded={open() ? "true" : "false"}
            aria-controls={`${id}-list`}
            aria-activedescendant={open() && shown()[active()] && !shown()[active()].disabled ? `${id}-opt-${shown()[active()].value}` : undefined}
            aria-invalid={errorText() ? "true" : undefined}
            aria-describedby={errorText() || hintText() ? `${id}-desc` : undefined}
            placeholder={selected().length && isMultiple() ? undefined : placeholderText()}
            disabled={isDisabled()}
            value={text()}
            onInput={(e) => { setQuery(e.currentTarget.value); setTyping(true); setOpen(true); setActive(Math.max(0, firstEnabled(shown()))); }}
            onFocus={show}
            onClick={show}
            onBlur={close}
            onKeyDown={onKeyDown}
          />
          <Show when={nameText()}>
            <For each={selected()}>{(v) => <input type="hidden" name={nameText()} value={v} />}</For>
          </Show>
        </div>
        <Show when={open()}>
          <ul id={`${id}-list`} role="listbox" aria-multiselectable={isMultiple() ? "true" : undefined} aria-label={labelText()} class={["ds-combobox__list", up() && "ds-combobox__list--up"]}>
            <For each={shown()} fallback={<li class="ds-combobox__empty">No results</li>}>{(o) => (
              <li
                id={`${id}-opt-${o.value}`}
                role="option"
                class="ds-combobox__option"
                aria-selected={selected().includes(o.value) ? "true" : "false"}
                aria-disabled={o.disabled ? "true" : undefined}
                data-active={shown()[active()] === o && !o.disabled ? "" : undefined}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => { if (!o.disabled) setActive(shown().indexOf(o)); }}
                onClick={() => pick(o)}
              >
                <span class="ds-combobox__option-label">{o.label}</span>
                <Show when={selected().includes(o.value)}><Icon name="check" fallback={check} size="sm" class="ds-combobox__check" /></Show>
              </li>
            )}</For>
          </ul>
        </Show>
      </div>
      <Show when={errorText() || hintText()}>
        <span id={`${id}-desc`} class={errorText() ? "ds-field__error" : "ds-field__hint"}>{errorText() ?? hintText()}</span>
      </Show>
    </div>
  );
}

export interface ComboboxProps extends Omit<ComboboxBaseProps, "selected" | "multiple" | "onSelect" | "onRemoveLast"> {
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
}

/** Searchable single select: type to filter, arrows to move, Enter to choose. */
export function Combobox(props: ComboboxProps) {
  const [value, setValue] = useControllable<string | null>(() => props.value, props.defaultValue ?? null, (v) => { if (typeof props.onChange === "function") props.onChange(v); });
  return <ComboboxBase {...props} selected={typeof value() === "string" && value() ? [value()!] : []} onSelect={setValue} />;
}
