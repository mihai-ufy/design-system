import { createEffect, createMemo, createSignal, createUniqueId, flush, For, Show, untrack } from "solid-js";
import { Portal, type JSX } from "@solidjs/web";
import "./Select.css";
import { Icon } from "../icons/Icon";
import { check, chevronDown } from "../icons/glyphs";
import { createFloating } from "./floating";
import { onFormReset } from "./formReset";
import { createLayer } from "./layer";
import { useOverlayDir } from "./overlayDir";
import { useControllable } from "./useControllable";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

interface CleanOption { value: string; label: string; disabled?: boolean }

/**
 * Usable options only: a non-array reads as no options; entries without a string (or finite-number) value or a
 * non-blank string label drop out, only boolean `true` disables, and duplicate values keep their first.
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

export interface SelectProps {
  /** Disabled options can't be picked; keyboard navigation and typeahead skip them. Entries without a usable value or a non-blank label, and duplicate values (first wins), draw nothing; a non-array reads as no options. */
  options: SelectOption[];
  /** Visible label above the trigger; also names the trigger and the list. */
  label?: JSX.Element;
  /** Helper text below the trigger, linked with `aria-describedby`. */
  description?: JSX.Element;
  /** Error message below the trigger, linked with `aria-describedby`; also gives the field its invalid style. */
  error?: JSX.Element;
  /** Trigger text while nothing is selected. Default "Select..."; a blank one reads as the default. */
  placeholder?: string;
  /** Selected value; setting it makes the component controlled. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Trigger height and font size. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Default false. A disabled Select's value is not submitted with its form. */
  disabled?: boolean;
  /** Form field name, carried by the hidden native select. */
  name?: string;
  /**
   * Called with the picked value, or `null` when the selected option is picked again (which clears it); also on
   * autofill and form reset, and also when controlled.
   */
  onChange?: (value: string | null) => void;
  /** Class for the root element. */
  class?: string;
}

/**
 * Styled single-select: a button that opens a listbox of options. Focus moves onto the options while open (arrows,
 * Home/End, PageUp/PageDown skip disabled ones; letters jump to a match; Enter or Space picks; Escape or Tab close it
 * and focus goes back to the trigger; a press outside closes it too). On the closed trigger, Up/Down and Enter/Space
 * open it, Left/Right and letters change the value directly. Picking the selected option again clears it. A hidden
 * native `<select>` carries `name` for forms (submission, reset, autofill).
 */
export function Select(props: SelectProps) {
  const id = `ds-select-${createUniqueId()}`;
  const dir = useOverlayDir();
  const options = createMemo(() => cleanOptions(props.options));
  const size = () => (props.size === "sm" || props.size === "lg" ? props.size : "md");
  const placeholder = () => (typeof props.placeholder === "string" && props.placeholder.trim() ? props.placeholder : "Select...");
  const isDisabled = () => props.disabled === true;
  const hasLabel = () => hasContent(props.label), hasDescription = () => hasContent(props.description), hasError = () => hasContent(props.error);
  const initialValue = () => (typeof props.defaultValue === "string" ? props.defaultValue : null);
  const [value, setValue] = useControllable<string | null>(() => (typeof props.value === "string" ? props.value : undefined), initialValue(), (v) => props.onChange?.(v));
  const [open, setOpen] = createSignal(false);
  /** Index of the highlighted (focused) option, -1 for none. */
  const [hl, setHl] = createSignal(-1);
  const [trigger, setTrigger] = createSignal<HTMLButtonElement | undefined>(undefined, { ownedWrite: true });
  const [content, setContent] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  let list!: HTMLUListElement, native!: HTMLSelectElement;
  const selected = createMemo(() => options().findIndex((o) => o.value === value()));
  const dataset = () => ({ "data-expanded": open() ? "" : undefined, "data-closed": open() ? undefined : "", "data-invalid": hasError() ? "" : undefined, "data-disabled": isDisabled() ? "" : undefined });

  /** Next enabled option from `from` in direction `d` (`from` itself excluded), or -1. */
  const step = (from: number, d: number) => {
    for (let i = from + d; i >= 0 && i < options().length; i += d) if (!options()[i].disabled) return i;
    return -1;
  };
  const collator = new Intl.Collator(undefined, { usage: "search", sensitivity: "base" });
  let search = "", searchTimer: ReturnType<typeof setTimeout> | undefined;
  /**
   * Typeahead: index of the enabled option whose label starts with what was typed in the last 500ms, from `from`; -1 if
   * none does, `undefined` if the key is not a typeahead key.
   */
  const typeahead = (e: KeyboardEvent, from: number) => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || (e.key === " " && !search.trim())) return;
    e.preventDefault();
    search += e.key;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => (search = ""), 500);
    const n = options().length;
    const find = (s: string, start: number) => {
      for (let k = 0; k < n; k++) {
        const i = (start + k) % n, o = options()[i];
        if (!o.disabled && collator.compare(o.label.slice(0, s.length), s) === 0) return i;
      }
      return -1;
    };
    // A longer search can stay on the current option; one letter (or the same letter again) moves on to the next match.
    const i = find(search, search.length > 1 ? Math.max(from, 0) : from + 1);
    return i < 0 && [...search].every((c) => c === search[0]) ? find(search[0], from + 1) : i;
  };

  /** Highlights and focuses option `i` (the listbox itself for -1), scrolling it into view. */
  const show = (i: number) => {
    setHl(i);
    const el = (list.children[i] ?? list) as HTMLElement;
    el.focus({ preventScroll: true });
    const r = el.getBoundingClientRect(), l = list.getBoundingClientRect();
    if (el !== list) list.scrollTop += r.top < l.top ? r.top - l.top : r.bottom > l.bottom ? r.bottom - l.bottom : 0;
  };
  /** Opens with the selected option highlighted, else the first (d = 1) or last (d = -1) enabled one, else none. */
  const openList = (d: number) => {
    if (!options().length) return;
    setHl(selected() >= 0 ? selected() : d > 0 ? step(-1, 1) : d < 0 ? step(options().length, -1) : -1);
    setOpen(true);
  };
  const close = () => {
    const active = document.activeElement;
    setOpen(false);
    setHl(-1);
    // Back to the trigger, unless focus has already moved on to something else.
    if (!active || active === document.body || content()?.contains(active)) trigger()?.focus({ preventScroll: true });
  };
  const pick = (i: number) => {
    const o = options()[i];
    if (!o || o.disabled) return;
    setValue(o.value === value() ? null : o.value);
    close();
  };

  createFloating(trigger, () => (open() ? content() : undefined), () => ({
    placement: "bottom-start",
    gutter: 8,
    dir: dir(),
    fit: true,
  }));
  createEffect(() => (open() ? content() : undefined), (el) => {
    if (!el) return;
    // Register the layer before focus moves in, so an enclosing non-modal layer does not see focus leave it.
    const unlayer = createLayer(el, { onDismiss: close, exclude: () => [trigger()], outsideFocus: true });
    show(untrack(hl));
    return unlayer;
  });

  // The hidden select tells form listeners about changes, like a native one; and follows form reset and autofill.
  createEffect(value, () => {
    native.dispatchEvent(new Event("input", { bubbles: true }));
    native.dispatchEvent(new Event("change", { bubbles: true }));
  }, { defer: true });
  onFormReset(() => native, () => {
    setValue(initialValue());
    flush();
    native.value = value() ?? "";
  });

  const onTriggerKeyDown = (e: KeyboardEvent) => {
    const t = typeahead(e, selected());
    if (t !== undefined) { if (t >= 0 && t !== selected()) setValue(options()[t].value); return; }
    const d = ({ Enter: 1, " ": 1, ArrowDown: 1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (d) { e.preventDefault(); e.stopPropagation(); openList(d); return; }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const i = selected() < 0 ? step(-1, 1) : step(selected(), e.key === "ArrowLeft" ? -1 : 1);
      if (i >= 0) setValue(options()[i].value);
    }
  };
  const onListKeyDown = (e: KeyboardEvent) => {
    const n = options().length, h = hl();
    // Tab closes too, leaving focus on the trigger (moving on from there could leave an enclosing modal).
    if (e.key === "Tab") { e.preventDefault(); return close(); }
    const t = typeahead(e, h);
    if (t !== undefined) return t >= 0 && show(t);
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); return pick(h); }
    let i = -1;
    if (e.key === "ArrowDown") i = step(h, 1);
    else if (e.key === "ArrowUp") i = step(h < 0 ? n : h, -1);
    else if (e.key === "Home") i = step(-1, 1);
    else if (e.key === "End") i = step(n, -1);
    else if ((e.key === "PageDown" || e.key === "PageUp") && h >= 0) {
      const d = e.key === "PageDown" ? 1 : -1;
      // About a page of options (10 when nothing is laid out).
      const rowHeight = (list.children[h] as HTMLElement | undefined)?.offsetHeight ?? 0;
      const per = rowHeight > 0 ? Math.floor(list.clientHeight / rowHeight) : 10;
      for (let k = per > 1 ? per - 1 : 10, j = h; k-- > 0 && (j = step(j, d)) >= 0;) i = j;
    } else return;
    e.preventDefault();
    if (i >= 0) show(i);
  };

  const labelId = () => (hasLabel() ? `${id}-label` : undefined);
  return (
    <div role="group" class={["ds-select", `ds-select--${size()}`, props.class]} {...dataset()}>
      <Show when={hasLabel()}><span id={`${id}-label`} class="ds-select__label" onClick={() => trigger()?.focus()}>{props.label}</span></Show>
      <select
        ref={native}
        class="ds-select__native"
        aria-hidden="true"
        tabindex={-1}
        name={props.name}
        disabled={isDisabled()}
        onChange={(e) => { if (e.currentTarget.value !== (value() ?? "")) setValue(e.currentTarget.value || null); }}
      >
        <option value="" />
        <For each={options()}>{(o) => <option value={o.value} selected={o.value === value()}>{o.label}</option>}</For>
      </select>
      <button
        ref={setTrigger}
        type="button"
        id={`${id}-trigger`}
        class="ds-select__trigger"
        disabled={isDisabled()}
        aria-haspopup="listbox"
        aria-expanded={open() ? "true" : "false"}
        aria-controls={open() ? `${id}-listbox` : undefined}
        aria-labelledby={[labelId(), `${id}-value`].filter(Boolean).join(" ")}
        aria-describedby={[hasDescription() && `${id}-description`, hasError() && `${id}-error`].filter(Boolean).join(" ") || undefined}
        {...dataset()}
        onClick={() => (open() ? close() : openList(0))}
        onKeyDown={onTriggerKeyDown}
      >
        <span id={`${id}-value`} class="ds-select__value" data-placeholder-shown={selected() < 0 ? "" : undefined}>
          {selected() < 0 ? placeholder() : options()[selected()].label}
        </span>
        <span class="ds-select__icon" aria-hidden="true" {...dataset()}><Icon name="chevron-down" fallback={chevronDown} size="sm" /></span>
      </button>
      <Show when={hasDescription()}><div id={`${id}-description`} class="ds-select__hint">{props.description}</div></Show>
      <Show when={hasError()}><div id={`${id}-error`} class="ds-select__error">{props.error}</div></Show>
      <Show when={open()}>
        <Portal>
          <div ref={setContent} class="ds-select__content" dir={dir()} {...dataset()}>
            <ul ref={list} id={`${id}-listbox`} role="listbox" tabindex={-1} class="ds-select__listbox" aria-labelledby={labelId()} onKeyDown={onListKeyDown}>
              <For each={options()}>{(o, i) => (
                <li
                  id={`${id}-option-${i()}`}
                  role="option"
                  class="ds-select__item"
                  tabindex={o.disabled ? undefined : hl() === i() ? 0 : -1}
                  aria-selected={selected() === i() ? "true" : "false"}
                  aria-disabled={o.disabled ? "true" : "false"}
                  data-key={o.value}
                  data-selected={selected() === i() ? "" : undefined}
                  data-highlighted={hl() === i() ? "" : undefined}
                  data-disabled={o.disabled ? "" : undefined}
                  onPointerMove={(e) => { if (e.pointerType === "mouse" && !o.disabled && hl() !== i()) show(i()); }}
                  onMouseDown={(e) => { if (o.disabled) e.preventDefault(); }}
                  onClick={() => pick(i())}
                >
                  <span class="ds-select__item-label">{o.label}</span>
                  {selected() === i() && <span class="ds-select__check" aria-hidden="true"><Icon name="check" fallback={check} size="sm" /></span>}
                </li>
              )}</For>
            </ul>
          </div>
        </Portal>
      </Show>
    </div>
  );
}
