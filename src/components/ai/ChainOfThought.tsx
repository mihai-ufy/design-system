import { Collapsible } from "@kobalte/core/collapsible";
import { Show, For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Badge } from "../Badge";
import { Spinner } from "../Spinner";
import { StatusDot } from "../StatusDot";
import "./ChainOfThought.css";

export type ChainOfThoughtStatus = "complete" | "active" | "pending";

export interface ChainOfThoughtProps {
  /** Summary shown in the trigger. */
  title?: JSX.Element;
  children?: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
}

/** Collapsible summary that expands to reveal the agent's reasoning steps. */
export function ChainOfThought(props: ChainOfThoughtProps) {
  return (
    <Collapsible
      class={["ds-cot", props.class]}
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
    >
      <Collapsible.Trigger class="ds-cot__trigger">
        <svg class="ds-cot__brain" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor"
          stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M8 2a3 3 0 0 0-3 3 2.5 2.5 0 0 0-1.5 4.3A2.5 2.5 0 0 0 6 13.5a2 2 0 0 0 2 0 2.5 2.5 0 0 0 2.5-4.2A2.5 2.5 0 0 0 11 5a3 3 0 0 0-3-3zM8 2v11.5" />
        </svg>
        <span class="ds-cot__title">{props.title ?? "Chain of Thought"}</span>
        <svg class="ds-cot__chevron" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor"
          stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 6l4 4 4-4" />
        </svg>
      </Collapsible.Trigger>
      <Collapsible.Content class="ds-cot__content">
        <ol class="ds-cot__steps">{props.children}</ol>
      </Collapsible.Content>
    </Collapsible>
  );
}

export interface ChainOfThoughtStepProps {
  label: JSX.Element;
  description?: JSX.Element;
  status?: ChainOfThoughtStatus;
  /** Custom icon replacing the status marker. */
  icon?: JSX.Element;
  children?: JSX.Element;
}

const statusText: Record<ChainOfThoughtStatus, string> = { complete: "Completed", active: "In progress", pending: "Pending" };

export function ChainOfThoughtStep(props: ChainOfThoughtStepProps) {
  const status = () => props.status ?? "complete";
  return (
    <li class={["ds-cot__step", `ds-cot__step--${status()}`]} aria-current={status() === "active" ? "step" : undefined}>
      <span class="ds-cot__marker" aria-hidden="true">
        <Show when={props.icon} fallback={
          <Show when={status() === "active"} fallback={
            <Show when={status() === "complete"} fallback={<StatusDot tone="neutral" />}>
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-6.5" /></svg>
            </Show>
          }><Spinner size="sm" color="current" /></Show>
        }>{props.icon}</Show>
      </span>
      <div class="ds-cot__body">
        <div class="ds-cot__label">
          {props.label}<span class="ds-cot__sr">{` (${statusText[status()]})`}</span>
        </div>
        <Show when={props.description}><div class="ds-cot__desc">{props.description}</div></Show>
        <Show when={props.children}><div class="ds-cot__extra">{props.children}</div></Show>
      </div>
    </li>
  );
}

export interface ChainOfThoughtSearchResultsProps {
  results: string[];
}

/** Row of badges for sources a step searched. */
export function ChainOfThoughtSearchResults(props: ChainOfThoughtSearchResultsProps) {
  return (
    <ul class="ds-cot__results" aria-label="Search results">
      <For each={props.results}>{(r) => (
        <li><Badge tone="info" size="sm">{r}</Badge></li>
      )}</For>
    </ul>
  );
}
