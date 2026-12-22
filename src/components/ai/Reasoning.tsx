import { Disclosure } from "../disclosure";
import { createEffect, createMemo, createSignal, onCleanup, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { brain, chevronDown } from "../../icons/glyphs";
import { Spinner } from "../Spinner";
import { useControllable } from "../useControllable";
import "./Reasoning.css";

export interface ReasoningProps {
  /** True while the model is still thinking. Opens the panel automatically. Only boolean `true` counts. */
  streaming?: boolean;
  /** Seconds spent thinking. A finite, positive number. Any other value reads as omitted: measured from the streaming flag, and if neither is known the label reads "Reasoning". */
  duration?: number;
  /** Controlled open state. Only a boolean counts; any other value reads as uncontrolled. */
  open?: boolean;
  /** Initial open state when uncontrolled. Only boolean `true` counts; otherwise it defaults to open when `streaming` is true on mount. */
  defaultOpen?: boolean;
  /** Collapse automatically shortly after streaming ends. Default true; only boolean `false` disables it. */
  autoClose?: boolean;
  /** Override the trigger label. A blank string, `false` or no label falls back to the generated label. */
  label?: JSX.Element;
  /** Only a function counts. */
  onOpenChange?: (open: boolean) => void;
  /** A non-string value draws no extra class. */
  class?: string;
  children?: JSX.Element;
}

const AUTO_CLOSE_MS = 1000;

/** Only a non-blank string counts as `class`, so `class={123}` draws nothing instead of a `123` class. */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

/** A finite, positive number of seconds, or undefined: NaN, Infinity, zero, negative and non-number durations are not durations. */
const cleanDuration = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in Task. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/** A label that draws something: a blank string, `false` or no label would leave an unnamed trigger. */
const usableLabel = (value: unknown): boolean => {
  if (value == null || typeof value === "boolean") return false;
  if (typeof value === "string") return value.trim().length > 0;
  return true;
}

/** Collapsible panel that shows a model's thinking; opens while streaming and folds away when done. */
export function Reasoning(props: ReasoningProps) {
  const [measured, setMeasured] = createSignal<number | undefined>();
  const streaming = () => props.streaming === true;
  const [open, set] = useControllable(
    () => (props.open === undefined ? undefined : props.open === true),
    untrack(() => props.defaultOpen === true || (props.defaultOpen === undefined && props.streaming === true)),
    (v) => { if (typeof props.onOpenChange === "function") props.onOpenChange(v); },
  );
  let start = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));

  createEffect(
    () => streaming(),
    (isStreaming, prev) => {
      clearTimeout(timer);
      if (isStreaming) {
        start = Date.now();
        setMeasured(undefined);
        if (!untrack(open)) set(true);
      } else if (prev) {
        setMeasured(Math.max(1, Math.round((Date.now() - start) / 1000)));
        if (props.autoClose !== false) timer = setTimeout(() => set(false), AUTO_CLOSE_MS);
      }
    },
  );

  const seconds = () => cleanDuration(props.duration) ?? measured();
  const label = () => usableLabel(props.label)
    ? props.label
    : streaming()
      ? "Thinking..."
      : seconds() === undefined ? "Reasoning" : `Thought for ${seconds()} second${seconds() === 1 ? "" : "s"}`;
  // Blank children draw no panel at all, so opening never shows an empty bordered box.
  const hasChildren = createMemo(() => hasContent(props.children));

  return (
    <Disclosure class={["ds-reasoning", cleanClass(props.class)]} open={open()} onOpenChange={set}>
      <Disclosure.Trigger class="ds-reasoning__trigger">
        <span class="ds-reasoning__lead">
          <Show when={streaming()} fallback={<Icon name="brain" fallback={brain} size="sm" />}>
            <Spinner size="sm" label="Thinking" />
          </Show>
        </span>
        <span class={["ds-reasoning__label", streaming() && "ds-reasoning__label--shimmer"]}>{label()}</span>
        <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-reasoning__icon" />
      </Disclosure.Trigger>
      <Show when={hasChildren()}>
        <Disclosure.Content class="ds-reasoning__content">
          <div class="ds-reasoning__body">{props.children}</div>
        </Disclosure.Content>
      </Show>
    </Disclosure>
  );
}
