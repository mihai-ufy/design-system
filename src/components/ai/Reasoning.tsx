import { Collapsible } from "@kobalte/core/collapsible";
import { createEffect, createSignal, onCleanup, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Spinner } from "../Spinner";
import "./Reasoning.css";

export interface ReasoningProps {
  /** True while the model is still thinking. Opens the panel automatically. */
  streaming?: boolean;
  /** Seconds spent thinking. When omitted it is measured from the streaming flag. */
  duration?: number;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Collapse automatically shortly after streaming ends. Default true. */
  autoClose?: boolean;
  /** Override the trigger label. */
  label?: JSX.Element;
  onOpenChange?: (open: boolean) => void;
  class?: string;
  children?: JSX.Element;
}

const AUTO_CLOSE_MS = 1000;

function Chevron() {
  return (
    <svg class="ds-reasoning__icon" viewBox="0 0 16 16" width="16" height="16" fill="none"
      stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

function Brain() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 2.5a2 2 0 0 0-2 2 2 2 0 0 0-1.5 3.3A2.2 2.2 0 0 0 4 11a2 2 0 0 0 4 .5V3.5A1.5 1.5 0 0 0 6 2.5z" />
      <path d="M10 2.5a2 2 0 0 1 2 2 2 2 0 0 1 1.5 3.3A2.2 2.2 0 0 1 12 11a2 2 0 0 1-4 .5" />
    </svg>
  );
}

/** Collapsible panel that shows a model's thinking; opens while streaming and folds away when done. */
export function Reasoning(props: ReasoningProps) {
  const [inner, setInner] = createSignal(props.defaultOpen ?? !!props.streaming);
  const [measured, setMeasured] = createSignal<number | undefined>();
  const open = () => props.open ?? inner();
  const set = (v: boolean) => { setInner(v); props.onOpenChange?.(v); };
  let start = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));

  createEffect(
    () => !!props.streaming,
    (streaming, prev) => {
      clearTimeout(timer);
      if (streaming) {
        start = Date.now();
        setMeasured(undefined);
        if (!open()) set(true);
      } else if (prev) {
        setMeasured(Math.max(1, Math.round((Date.now() - start) / 1000)));
        if (props.autoClose !== false) timer = setTimeout(() => set(false), AUTO_CLOSE_MS);
      }
    },
  );

  const seconds = () => props.duration ?? measured();
  const label = () => props.label ?? (props.streaming
    ? "Thinking..."
    : seconds() === undefined ? "Thought for a few seconds" : `Thought for ${seconds()} second${seconds() === 1 ? "" : "s"}`);

  return (
    <Collapsible class={`ds-reasoning ${props.class ?? ""}`} open={open()} onOpenChange={set}>
      <Collapsible.Trigger class="ds-reasoning__trigger">
        <span class="ds-reasoning__lead">
          <Show when={props.streaming} fallback={<Brain />}>
            <Spinner size="sm" label="Thinking" />
          </Show>
        </span>
        <span class={`ds-reasoning__label ${props.streaming ? "ds-reasoning__label--shimmer" : ""}`}>{label()}</span>
        <Chevron />
      </Collapsible.Trigger>
      <Collapsible.Content class="ds-reasoning__content">
        <div class="ds-reasoning__body">{props.children}</div>
      </Collapsible.Content>
    </Collapsible>
  );
}
